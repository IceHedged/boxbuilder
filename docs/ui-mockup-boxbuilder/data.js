// Gegevens van de mockup. Begrippen, het overzicht van de korte labels, papier en groepen van templates.
// De labels van "nu" komen uit src/i18n/nl.json en de templates (4 dec 2026), de rest is voorstel.

// Besluit 4 dec: dozen (ook D3, D4, D7) lengte × breedte × hoogte; kasten en lades (O3, O4, O5, D2, D6, bakkentorens) breedte × diepte × hoogte.
const BEGRIPPEN = [
  { id: "lengte · breedte", ic: "b-x", wat: "Langs de voorkant (x). Dozen: lengte. Kasten en lades: breedte.", vervangt: "Li, L, Bi, Mx, Kx, Ab, S (zijde)" },
  { id: "breedte · diepte", ic: "b-z", wat: "Van voor naar achter (z). Dozen: breedte. Kasten en lades: diepte.", vervangt: "Wi, W, D, Mz, Kz, Db" },
  { id: "hoogte", ic: "b-y", wat: "Van onder naar boven (y).", vervangt: "Hi, H, Hk, Hb, hb, hd, Hd, hk, hs, Ho, Mh, Kh" },
  { id: "lengte (los deel)", ic: "b-lengte", wat: "Maat van een los, lang deel: kap, strook.", vervangt: "e" },
  { id: "dikte", ic: "b-dikte", wat: "Dikte van een plaat of van de inhoud.", vervangt: "t, l, T" },
  { id: "aantal", ic: "b-aantal", wat: "Hoeveel lades, zijden of lagen.", vervangt: "n" },
  { id: "speling", ic: "b-speling", wat: "Ruimte rond iets dat erin past.", vervangt: "s, sk, c" },
  { id: "afstand", ic: "b-spleet", wat: "Ruimte tussen twee delen naast elkaar.", vervangt: "g, vo, vb" },
  { id: "uitsteek", ic: "b-uitsteek", wat: "Hoe ver een deel buiten een ander deel steekt.", vervangt: "u, uk" },
  { id: "overlap", ic: "b-overlap", wat: "Hoe ver twee delen over elkaar liggen.", vervangt: "ov" },
  { id: "omslag", ic: "b-omslag", wat: "Papier of linnen om de rand naar de andere kant.", vervangt: "o" },
  { id: "flap", ic: "b-flap", wat: "Smalle strook papier om de hoek op het volgende vlak.", vervangt: "f" },
  { id: "terugligging", ic: "b-terug", wat: "Hoe ver een voorkant achter de rand ligt.", vervangt: "r" },
  { id: "straal", ic: "b-straal", wat: "Straal van een ronde vorm.", vervangt: "ru" },
  { id: "hoek", ic: "b-hoek", wat: "Hoek in graden.", vervangt: "hoek" },
  { id: "punt", ic: "b-punt", wat: "Plaats van een punt van de deellijn.", vervangt: "a, b, S (deellijn), PL, PR, naad" },
];
const PLAATSEN = [
  { id: "binnen", ic: "b-binnen", wat: "De maat van de ruimte binnen de wanden." },
  { id: "buiten", ic: "b-buiten", wat: "De maat over de buitenkant van de wanden." },
  { id: "inhoud", ic: "b-inhoud", wat: "De maat van wat erin moet: boek, doos, voorwerp." },
  { id: "afgeleid", ic: "b-afgeleid", wat: "Bound rekent de maat uit. Klik op het slot om hem zelf te kiezen." },
];

// Nieuw label per oud symbool (groep · plaats · begrip). Bij meer betekenissen: per template.
const NIEUW = {
  Li: "Bak · binnen · lengte", Wi: "Bak · binnen · breedte", "Li@o4": "Kast · binnen · breedte", "Wi@o4": "Kast · binnen · diepte", "Li@o3": "Kast · binnen · breedte", "Wi@o3": "Kast · binnen · diepte", Hi: "Bak · binnen · hoogte",
  "L@o3a": "Inhoud · lengte", "L@d3": "Kubus · buiten · lengte",
  "W@o3a": "Inhoud · breedte", "W@chitsu": "Inhoud (boek) · breedte", "W@d3": "Kubus · buiten · breedte", "W@veelhoek": "Bak · buiten · breedte over de vlakken",
  "H@chitsu": "Inhoud (boek) · hoogte", "H@bakkentoren": "Inhoud · hoogte", "H@d3": "Kubus · buiten · hoogte", "H@d6": "Molenwiek · buiten · hoogte",
  T: "Inhoud · dikte", Bi: "Kast · binnen · breedte", D: "Kast · binnen · diepte",
  "n@veelhoek": "Zijden · aantal", n: "Lades · aantal", Hk: "Lade · hoogte",
  "Hb@o3a": "Buitenbak · binnen · hoogte", Hb: "Bovenbak · binnen · hoogte", hb: "Bak · hoogte (per laag)",
  hd: "Deksel · hoogte", Hd: "Dekselbak · binnen · hoogte", hk: "Kraag · hoogte", hs: "Schot · hoogte", Ho: "Onderbak · hoogte",
  u: "Kraag · uitsteek", uk: "Kast · uitsteek", s: "Deksel · speling", sk: "Materiaal · speling kraag", c: "Dekselbak · speling", g: "Scharnier · afstand",
  a: "Deellijn · punt links", b: "Deellijn · punt rechts", "S@d2": "Deellijn · punt voor", "S@d6": "Molenwiek · buiten · breedte (zijde)",
  PL: "Deellijn · punt achter links", PR: "Deellijn · punt achter rechts", naad: "Deellijn · hoogte van de naad",
  e: "Kap · lengte", ov: "Kap · overlap", ru: "Uitsparing · straal", hoek: "Klep · hoek", r: "Lade · terugligging",
  "Mx@d4": "Middenbak · binnen · breedte", "Mz@d4": "Middenbak · binnen · diepte", "Mh@d4": "Middenbak · binnen · hoogte",
  "Mx@d2": "Mantel · buiten · breedte", "Mz@d2": "Mantel · buiten · diepte", "Mh@d2": "Mantel · buiten · hoogte",
  Kx: "Kast · buiten · breedte", Kz: "Kast · buiten · diepte", Kh: "Kast · buiten · hoogte",
  Ab: "Bak · buiten · breedte", Db: "Bak · buiten · diepte", vo: "Bak · afstand onder", vb: "Bak · afstand boven",
  t: "Materiaal · dikte grijsbord", l: "Materiaal · dikte linnen", o: "Materiaal · omslag", f: "Materiaal · flap",
};

const GROEPEN = [
  { naam: "Dozen", sleutels: ["kraagdoos", "o1", "o1-pennenbak", "o2", "o3a", "chitsu-A", "chitsu-B", "chitsu-C", "veelhoek", "d3", "d4", "d7"] },
  { naam: "Kasten en lades", sleutels: ["o3", "o4", "o5", "d2", "d6", "bakkentoren", "bakkentoren-d5"] },
];
const MAAT = { kraagdoos: "112 × 72 × 66", o1: "225 × 150 × 35", "o1-pennenbak": "", o2: "135 × 92,5 × 24", o3a: "210 × 148 × 20", o3: "210 × 144,5", "chitsu-A": "148 × 210 × 15", "chitsu-B": "148 × 210 × 15", "chitsu-C": "148 × 210 × 15", veelhoek: "8 zijden · 120", o4: "170 × 130", o5: "160 × 125 · 3 lades", d2: "160 × 125 · 3 lades", d6: "168 × 53", bakkentoren: "117 × 117 · 5 lagen", "bakkentoren-d5": "117 × 117", d3: "114 × 114 × 114", d4: "94 × 94 × 92", d7: "220 × 110 × 50" };

// Papier (voorbeelden). staal = CSS-achtergrond; kleur = kleur op het model.
const PAPIER = [
  { id: "marmer", naam: "Marmer blauw", cat: "Marmer", fmt: "50 × 70", lr: "lang", kleur: "#4b6688",
    staal: "radial-gradient(ellipse 60% 30% at 30% 40%,#7d97b6 0 18%,transparent 40%),radial-gradient(ellipse 50% 25% at 70% 70%,#2f4663 0 20%,transparent 45%),repeating-linear-gradient(120deg,#4b6688 0 7px,#5d7899 7px 11px,#41597a 11px 19px)" },
  { id: "linnen-ant", naam: "Linnen antraciet", cat: "Linnen", fmt: "rol 110", lr: "lang", kleur: "#3e4045",
    staal: "repeating-linear-gradient(0deg,#3e4045 0 2px,#47494f 2px 3px),repeating-linear-gradient(90deg,transparent 0 2px,rgba(255,255,255,.05) 2px 3px)" },
  { id: "zand", naam: "Ingres zand", cat: "Effen", fmt: "50 × 65", lr: "kort", kleur: "#d9c8a3",
    staal: "repeating-linear-gradient(0deg,#d9c8a3 0 3px,#d4c39d 3px 4px)" },
  { id: "linnen-oker", naam: "Linnen oker", cat: "Linnen", fmt: "rol 110", lr: "lang", kleur: "#c29347",
    staal: "repeating-linear-gradient(0deg,#c29347 0 2px,#b98a3f 2px 3px),repeating-linear-gradient(90deg,transparent 0 2px,rgba(255,255,255,.08) 2px 3px)" },
  { id: "japans", naam: "Japans kozo wit", cat: "Japans", fmt: "64 × 97", lr: "lang", kleur: "#efe8da",
    staal: "repeating-linear-gradient(80deg,#efe8da 0 9px,#e6dfd0 9px 10px),repeating-linear-gradient(10deg,transparent 0 13px,rgba(120,100,70,.07) 13px 14px)" },
  { id: "chiyogami", naam: "Chiyogami asanoha", cat: "Japans", fmt: "48 × 64", lr: "geen", kleur: "#7c3b3b",
    staal: "repeating-conic-gradient(from 30deg at 50% 50%,#7c3b3b 0 60deg,#8e4a46 60deg 120deg),#7c3b3b" },
  { id: "groen", naam: "Fabriano bosgroen", cat: "Effen", fmt: "50 × 70", lr: "lang", kleur: "#3f5b47", staal: "#3f5b47" },
  { id: "marmer-rood", naam: "Marmer bordeaux", cat: "Marmer", fmt: "50 × 70", lr: "lang", kleur: "#6d2f35",
    staal: "radial-gradient(ellipse 55% 25% at 40% 35%,#a35a5d 0 20%,transparent 42%),repeating-linear-gradient(60deg,#6d2f35 0 6px,#7e3c41 6px 10px)" },
  { id: "linnen-grijs", naam: "Linnen parelgrijs", cat: "Linnen", fmt: "rol 110", lr: "lang", kleur: "#a9a7a1",
    staal: "repeating-linear-gradient(0deg,#a9a7a1 0 2px,#b3b1ab 2px 3px),repeating-linear-gradient(90deg,transparent 0 2px,rgba(0,0,0,.04) 2px 3px)" },
  { id: "kraft", naam: "Kraft naturel", cat: "Effen", fmt: "rol 100", lr: "lang", kleur: "#b08a5e", staal: "repeating-linear-gradient(0deg,#b08a5e 0 2px,#a98457 2px 3px)" },
  { id: "pastel", naam: "Canson nevel", cat: "Effen", fmt: "50 × 65", lr: "kort", kleur: "#c9d2d1", staal: "#c9d2d1" },
  { id: "goud", naam: "Lokta goudspikkel", cat: "Japans", fmt: "50 × 75", lr: "geen", kleur: "#8b7a52",
    staal: "radial-gradient(circle at 20% 30%,#d9be6a 0 2px,transparent 3px),radial-gradient(circle at 70% 60%,#d9be6a 0 1.5px,transparent 2.5px),#8b7a52" },
];
const GRIJSBORD = { id: "grijsbord", naam: "Grijsbord (niet bekleed)", kleur: "#a8a49a" };

const ONTWERPEN = [
  { naam: "Ladekast blauw marmer", t: "d2", maat: "168 × 129 × 138", bew: "vandaag 21:40", kleuren: { deur: "#4b6688", middendriehoek: "#3e4045", lade: "#c29347" } },
  { naam: "Ringdoosje Anna", t: "kraagdoos", maat: "60 × 60 × 40", bew: "gisteren", kleuren: { deksel: "#6d2f35", bak: "#d9c8a3" } },
  { naam: "Chitsu – Kikko 99", t: "chitsu-A", maat: "105 × 152 × 9", bew: "2 dec", kleuren: { _: "#3e4045" } },
  { naam: "Pennenbak bureau", t: "o1-pennenbak", maat: "230 × 80 × 60", bew: "30 nov", kleuren: { _: "#3f5b47" } },
  { naam: "Molenwiek kralen", t: "d6", maat: "168 × 53", bew: "28 nov", kleuren: { _: "#c29347" } },
  { naam: "Clamshell schetsboek A5", t: "o3a", maat: "216 × 154 × 26", bew: "25 nov", kleuren: { _: "#a9a7a1" } },
  { naam: "Kubus voor theezakjes", t: "d3", maat: "114 × 114 × 114", bew: "22 nov", kleuren: { _: "#7c3b3b" } },
  { naam: "Bakkentoren knopen", t: "bakkentoren", maat: "122 × 122 × 160", bew: "20 nov", kleuren: { _: "#c9d2d1" } },
];

// Gemeten op 4 dec met de kern (templatekaartFrames): sprong in px van de stilstaande kaart naar het eerste
// frame van de animatie, en de schaal in px per 100 mm op een kaart van 160 × 110.
const METING = [
  ["Chitsu A, B, C", 10.7, 0.89, 21.1], ["Kubus – diagonale klep", 5.4, 0.84, 32.9], ["Ladekast met diagonale deuren", 4.9, 0.96, 23.7],
  ["Clamshell", 4.3, 0.87, 24.5], ["Bakkentoren – vierkant open", 4.3, 1.0, 28.4], ["Vleugelkubus", 3.8, 0.93, 29.1],
  ["Bakkentoren – diagonaal open", 3.8, 1.0, 26.8], ["Doosje met kraag", 3.3, 0.94, 35.9], ["Kabinet", 1.3, 0.94, 19.8],
];

const LABELS=[{"s": "a", "lab": ["Deellijn links a"], "t": ["d3", "veelhoek"], "soort": ["afgeleid"]}, {"s": "Ab", "lab": ["Bak buiten Ab"], "t": ["bakkentoren"], "soort": ["invoer"]}, {"s": "ao", "lab": [], "t": ["veelhoek"], "soort": ["afgeleid"]}, {"s": "b", "lab": ["Deellijn rechts b"], "t": ["d3"], "soort": ["afgeleid"]}, {"s": "Bi", "lab": ["Binnenbreedte Bi"], "t": ["d2", "o5"], "soort": ["invoer"]}, {"s": "binnenbakH", "lab": [], "t": ["o3a"], "soort": ["afgeleid"]}, {"s": "binnenbakL", "lab": [], "t": ["o3a"], "soort": ["afgeleid"]}, {"s": "binnenbakW", "lab": [], "t": ["o3a"], "soort": ["afgeleid"]}, {"s": "buitenbakHi", "lab": [], "t": ["o3a"], "soort": ["afgeleid"]}, {"s": "buitenbakLi", "lab": [], "t": ["o3a"], "soort": ["afgeleid"]}, {"s": "buitenbakWi", "lab": [], "t": ["o3a"], "soort": ["afgeleid"]}, {"s": "c", "lab": ["Speling dekselbak c"], "t": ["o3", "o3a"], "soort": ["afgeleid"]}, {"s": "D", "lab": ["Binnendiepte D"], "t": ["d2", "o5"], "soort": ["invoer"]}, {"s": "Db", "lab": ["Bak buiten Db"], "t": ["bakkentoren"], "soort": ["invoer"]}, {"s": "dekselbakL", "lab": [], "t": ["o3"], "soort": ["afgeleid"]}, {"s": "dekselbakW", "lab": [], "t": ["o3"], "soort": ["afgeleid"]}, {"s": "e", "lab": ["Lengte kap e"], "t": ["d7"], "soort": ["invoer"]}, {"s": "ek", "lab": [], "t": ["d7"], "soort": ["afgeleid"]}, {"s": "ekb", "lab": [], "t": ["d7"], "soort": ["afgeleid"]}, {"s": "f", "lab": ["Zijflap f"], "t": ["alle"], "soort": ["instelling"]}, {"s": "g", "lab": ["Spleet g"], "t": ["chitsu", "o2", "o3", "o3a", "o4", "veelhoek"], "soort": ["afgeleid"]}, {"s": "H", "lab": ["Hoogte H (buiten)", "Inhoud hoogte H"], "t": ["bakkentoren", "chitsu", "d3", "d6"], "soort": ["afgeleid", "invoer"]}, {"s": "Hb", "lab": ["Binnenhoogte buitenbak", "Hoogte bak boven Hb"], "t": ["o3", "o3a", "o4"], "soort": ["afgeleid", "invoer"]}, {"s": "hb", "lab": ["Bakhoogte hb"], "t": ["bakkentoren"], "soort": ["afgeleid"]}, {"s": "Hc", "lab": [], "t": ["chitsu"], "soort": ["afgeleid"]}, {"s": "hd", "lab": ["Wandhoogte deksel hd"], "t": ["kraagdoos"], "soort": ["afgeleid", "invoer"]}, {"s": "Hd", "lab": ["Binnenhoogte dekselbak Hd"], "t": ["o3"], "soort": ["afgeleid"]}, {"s": "Hi", "lab": ["Doos binnen hoogte Hi", "Hoogte Hi"], "t": ["d7", "kraagdoos", "o1", "o2", "veelhoek"], "soort": ["invoer"]}, {"s": "Hk", "lab": ["Hoogte ladevak Hk"], "t": ["d2", "o3", "o4", "o5"], "soort": ["invoer"]}, {"s": "hk", "lab": ["Kraaghoogte hk"], "t": ["d3"], "soort": ["afgeleid"]}, {"s": "hkMax", "lab": [], "t": ["d3"], "soort": ["afgeleid"]}, {"s": "hm", "lab": [], "t": ["chitsu"], "soort": ["afgeleid"]}, {"s": "Ho", "lab": ["Onderbak hoogte Ho"], "t": ["d7"], "soort": ["afgeleid"]}, {"s": "hoek", "lab": ["Hoek"], "t": ["d3"], "soort": ["afgeleid"]}, {"s": "Hr", "lab": [], "t": ["o3", "o4"], "soort": ["afgeleid"]}, {"s": "hs", "lab": ["Schothoogte hs"], "t": ["d3", "o1", "o2", "o3", "o4"], "soort": ["afgeleid"]}, {"s": "kant", "lab": [], "t": ["veelhoek"], "soort": ["afgeleid"]}, {"s": "kapB", "lab": [], "t": ["d7"], "soort": ["afgeleid"]}, {"s": "kapD", "lab": [], "t": ["d7"], "soort": ["afgeleid"]}, {"s": "kapH", "lab": [], "t": ["d7"], "soort": ["afgeleid"]}, {"s": "Kh", "lab": [], "t": ["d2"], "soort": ["afgeleid"]}, {"s": "Kx", "lab": [], "t": ["d2"], "soort": ["afgeleid"]}, {"s": "Kz", "lab": [], "t": ["d2"], "soort": ["afgeleid"]}, {"s": "L", "lab": ["Inhoud lengte L", "Lengte L (buiten)"], "t": ["d3", "o3a"], "soort": ["invoer"]}, {"s": "l", "lab": ["Dikte linnen l"], "t": ["alle"], "soort": ["instelling"]}, {"s": "ladeB", "lab": [], "t": ["d6"], "soort": ["afgeleid"]}, {"s": "ladeD", "lab": [], "t": ["d6"], "soort": ["afgeleid"]}, {"s": "ladeH", "lab": [], "t": ["d6"], "soort": ["afgeleid"]}, {"s": "Li", "lab": ["Doos binnen lengte Li", "Lengte Li"], "t": ["d7", "kraagdoos", "o1", "o2", "o3", "o4"], "soort": ["invoer"]}, {"s": "Lm", "lab": [], "t": ["d7"], "soort": ["afgeleid"]}, {"s": "Lo", "lab": [], "t": ["d7"], "soort": ["afgeleid"]}, {"s": "Mh", "lab": ["Middenbak hoogte Mh"], "t": ["d2", "d4"], "soort": ["afgeleid", "invoer"]}, {"s": "Mx", "lab": ["Middenbak breedte Mx"], "t": ["d2", "d4"], "soort": ["afgeleid", "invoer"]}, {"s": "Mz", "lab": ["Middenbak diepte Mz"], "t": ["d2", "d4"], "soort": ["afgeleid", "invoer"]}, {"s": "n", "lab": ["Aantal lades n", "Aantal zijden n"], "t": ["bakkentoren", "d2", "o5", "veelhoek"], "soort": ["invoer"]}, {"s": "naad", "lab": ["Naadhoogte (K0)"], "t": ["d3", "o4"], "soort": ["afgeleid"]}, {"s": "o", "lab": ["Omslag o"], "t": ["alle"], "soort": ["instelling"]}, {"s": "ov", "lab": ["Overlap kap over de klep ov"], "t": ["d7"], "soort": ["invoer"]}, {"s": "overlap", "lab": [], "t": ["d7"], "soort": ["afgeleid"]}, {"s": "PL", "lab": [], "t": ["d2"], "soort": ["afgeleid"]}, {"s": "PR", "lab": [], "t": ["d2"], "soort": ["afgeleid"]}, {"s": "r", "lab": ["Terugligging lade r"], "t": ["d2", "o4"], "soort": ["afgeleid"]}, {"s": "ru", "lab": ["Straal uitsparing ru"], "t": ["d7"], "soort": ["invoer"]}, {"s": "S", "lab": ["Zijde S (buiten)"], "t": ["d2", "d6"], "soort": ["afgeleid", "invoer"]}, {"s": "s", "lab": ["Speling deksel s"], "t": ["d4", "kraagdoos"], "soort": ["afgeleid", "invoer"]}, {"s": "schuif", "lab": [], "t": ["d7"], "soort": ["afgeleid"]}, {"s": "sk", "lab": ["Speling kraag sk"], "t": ["alle"], "soort": ["instelling"]}, {"s": "strook", "lab": [], "t": ["veelhoek"], "soort": ["afgeleid"]}, {"s": "Sx", "lab": [], "t": ["bakkentoren"], "soort": ["afgeleid"]}, {"s": "Sy", "lab": [], "t": ["bakkentoren"], "soort": ["afgeleid"]}, {"s": "T", "lab": ["Inhoud dikte T"], "t": ["chitsu", "o3a"], "soort": ["invoer"]}, {"s": "t", "lab": ["Dikte grijsbord t"], "t": ["alle"], "soort": ["instelling"]}, {"s": "Tc", "lab": [], "t": ["chitsu"], "soort": ["afgeleid"]}, {"s": "u", "lab": ["Uitsteek kraag u"], "t": ["kraagdoos", "veelhoek"], "soort": ["invoer"]}, {"s": "uk", "lab": ["Uitsteek kast uk"], "t": ["o2", "o3", "o3a", "o4"], "soort": ["afgeleid"]}, {"s": "vak", "lab": [], "t": ["d6"], "soort": ["afgeleid"]}, {"s": "vast", "lab": ["vast"], "t": ["d7"], "soort": ["afgeleid"]}, {"s": "vb", "lab": ["Afstand boven vb"], "t": ["bakkentoren"], "soort": ["afgeleid"]}, {"s": "vo", "lab": ["Afstand onder vo"], "t": ["bakkentoren"], "soort": ["afgeleid"]}, {"s": "vTussen", "lab": [], "t": ["bakkentoren"], "soort": ["afgeleid"]}, {"s": "W", "lab": ["Breedte W (buiten)", "Breedte over de vlakken W", "Inhoud breedte W"], "t": ["chitsu", "d3", "o3a", "veelhoek"], "soort": ["invoer"]}, {"s": "Wc", "lab": [], "t": ["chitsu"], "soort": ["afgeleid"]}, {"s": "Wi", "lab": ["Breedte Wi", "Doos binnen breedte Wi"], "t": ["d7", "kraagdoos", "o1", "o2", "o3", "o4"], "soort": ["invoer"]}, {"s": "Wo", "lab": [], "t": ["d7"], "soort": ["afgeleid"]}];
