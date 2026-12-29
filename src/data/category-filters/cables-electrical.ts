import { apart, coded, figures, followed, norms, spelled, standard, type, value, wordsOf, type CategoryFilterTree, type FilterNode, type FilterValue } from "./build";
import { colors, features, finishes, ipRatings, materials, PHASES, POWER_CLASSES, shapes, uses, volts } from "./shared";

/* ------------------------------------ Cables ------------------------------------ */

/** Goods named after the cable or wire they serve: a "cable tray" is no cable. */
/** Copper for motors and transformers, wrapped instead of enameled. */
const COVERED = ["paper covered", "paper insulated", "fiberglass covered", "fibreglass covered", "glass fiber covered", "glass covered"];
const ENAMELED_FR = ["", "de cuivre ", "en cuivre ", "cuivre ", "d'aluminium ", "d’aluminium ", "aluminium ", "rond ", "meplat "].flatMap((made) => [`fil ${made}emaille`, `fils ${made}emailles`]);

const NOT_CABLES = [
  ...followed(
    "cable", "gland", "tie", "tray", "ladder", "basket", "lug", "accessories", "accessory", "clamp", "clip", "cleat", "saddle", "hanger", "holder", "marker", "label", "tag",
    "joint", "jointing", "termination", "terminal", "splice", "splicing", "end cap", "cap", "sleeve", "sleeving", "drum", "spool", "connector", "trunking", "duct", "raceway", "rack",
    "management", "protection", "protector", "compound", "material", "raw material", "entry", "box", "puller", "pulling", "stripper", "stripping", "cutter", "cutting", "crimping",
    "tester", "fault", "roller", "warning tape", "carrier", "strap", "tool", "breakout", "breakout boot", "drag chain", "jack", "tape", "filler", "reel", "bobbin", "winch",
  ),
  ...followed("wire", "connector", "nut", "duct", "mesh", "rope", "stripper", "stripping", "cutter", "cutting", "terminal", "ferrule", "loom", "marker", "spool", "tie", "clip", "trunking", "rod", "drawing", "pulling", "splice"),
  ...followed("wiring", "duct", "accessories", "accessory", "device", "terminal"),
  ...followed("conductor", "rail", "bar"),
  ...["lightning", "down"].map((word) => `${word} conductor`),
  ...["steel", "welding", "binding", "barbed", "tie", "stay", "guy", "spring"].map((word) => `${word} wire`),
  ...["", "power ", "xlpe ", "pvc ", "armoured ", "armored ", "electrical ", "electric ", "control ", "coaxial ", "optical ", "fiber ", "fiber optic ", "communication ", "aluminum ", "aluminium ", "copper ", "lv ", "mv ", "hv ", "fire resistant ", "flat ", "solar ", "armoured power ", "xlpe power ", "3 core ", "3 core xlpe ", "single core ", "single core xlpe ", "abc ", "abc aerial "]
    .flatMap((kind) => ["for", "with", "pour", "avec"].map((word) => `${word} ${kind}cable`)),
  ...["enameled", "enamelled", "magnet", "winding", "triple insulated", ...COVERED].flatMap((kind) =>
    ["", "copper ", "aluminum ", "aluminium ", "round ", "flat ", "rectangular ", "round copper ", "flat copper ", "rectangular copper ", "cca ", "copper round ", "copper flat ", "copper winding ", "copper magnet ", "copper clad aluminum "].map((made) => `${kind} ${made}wire`)),
  "litz wire", "for wire", "cord grip", "cable y elevacion", "& fils", "et fils", "core cable manufacturing",
  ...["chemin de", "chemins de", "echelle a", "accessoire de", "accessoires de", "accessoire pour", "accessoires pour", "repere de", "reperes de", "extremite de", "extremites de", "cosse de", "cosses de", "serre", "passe", "attache", "attaches", "attaches de", "coupe", "touret de", "tourets de", "tire"]
    .flatMap((word) => [`${word} cable`, `${word} cables`]),
  ...ENAMELED_FR, "fil de bobinage", "fils de bobinage", "fil machine", "fil barbele",
];

const MEDIUM_KV = ["3", "3.3", "3.6", "6", "6.6", "7.2", "10", "11", "12", "15", "17.5", "20", "22", "24", "30", "33", "35", "36"].flatMap((n) => spelled(n, "kv"));
const HIGH_KV = ["40.5", "45", "60", "66", "69", "72.5", "90", "110", "115", "132", "138", "150", "220", "225", "230", "275", "330", "345", "380", "400", "500"].flatMap((n) => spelled(n, "kv"));
const network = (...categories: string[]) => categories.flatMap((n) => [`cat${n}`, `cat ${n}`, `cat.${n}`, `cat. ${n}`, `category ${n}`, `categorie ${n}`]);

const AUDIO_VIDEO = type("av", ["USB, HDMI & audio cables", "Câbles USB, HDMI et audio", "كابلات USB وHDMI والصوت", "USB、HDMI 与音频线"], {
  terms: ["usb", "hdmi", "vga", "dvi", "displayport", "display port", "audio", "speaker", "microphone", "haut parleur", "haut-parleurs", "aux cable", "type c", "charging cable"],
  except: ["ev charging cable", "electric vehicle charging cable"],
});

/** Cables made for one place or machine. */
const SPECIAL = [
  type("marine", ["Marine & ship cables", "Câbles marine et navire", "كابلات السفن", "船用电缆"], { terms: ["marine", "ship", "shipboard", "vessel", "navire", "naval"], except: ["sous marine"] }),
  type("mining", ["Mining cables", "Câbles miniers", "كابلات المناجم", "矿用电缆"], { terms: ["mining", "mine", "minier", "miniers", "coal"] }),
  type("railway", ["Railway & signaling cables", "Câbles ferroviaires et de signalisation", "كابلات السكك الحديدية والإشارات", "铁路信号电缆"], {
    terms: ["railway", "rail", "signaling", "signalling", "metro", "ferroviaire", "rolling stock"],
    except: ["din rail"],
  }),
  type("welding", ["Welding cables", "Câbles de soudage", "كابلات اللحام", "焊接电缆"], { terms: ["welding", "soudage", "soudure"], sure: ["h01n2-d", "h01n2d"], except: ["exothermic welding", "welding wire"] }),
  type("submersible", ["Submersible pump cables", "Câbles pour pompes immergées", "كابلات المضخات الغاطسة", "潜水泵电缆"], { terms: ["submersible", "immerge", "immergee", "immergees"] }),
  type("high-temperature", ["High-temperature cables (silicone, PTFE)", "Câbles haute température (silicone, PTFE)", "كابلات الحرارة العالية (سيليكون وPTFE)", "高温电缆（硅胶、PTFE）"], {
    terms: ["high temperature", "heat resistant", "haute temperature", "silicone", "teflon", "ptfe", "fep", "etfe", "mineral insulated"],
  }),
  type("lifting", ["Elevator & crane cables", "Câbles pour ascenseurs et grues", "كابلات المصاعد والرافعات", "电梯与起重机电缆"], {
    terms: ["elevator", "lift", "crane", "hoist", "festoon", "escalator", "ascenseur", "grue", "travelling", "traveling"],
  }),
  type("ev", ["EV charging cables", "Câbles de recharge pour véhicules électriques", "كابلات شحن السيارات الكهربائية", "电动汽车充电电缆"], {
    terms: ["ev", "electric vehicle", "new energy vehicle", "vehicule electrique", "vehicules electriques"],
  }),
  type("automotive", ["Automotive & battery cables", "Câbles automobiles et de batterie", "كابلات السيارات والبطاريات", "汽车与蓄电池线"], {
    terms: ["automotive", "vehicle", "car", "truck", "trailer", "automobile", "battery", "batterie", "auto"],
    except: ["electric vehicle", "new energy vehicle", "battery energy storage", "battery storage"],
  }),
  type("heating", ["Heating cables", "Câbles chauffants", "كابلات التسخين", "发热电缆"], { terms: ["heating", "heat tracing", "trace heating", "chauffant", "chauffants", "snow melting"] }),
  type("alarm", ["Alarm & CCTV cables", "Câbles alarme et vidéosurveillance", "كابلات الإنذار والمراقبة", "报警与监控线缆"], {
    terms: ["alarm", "alarme", "cctv", "surveillance", "videosurveillance", "security", "camera"],
  }),
];

/** Fittings for aerial fiber are line hardware, not cable. */
const FIBER_FITTINGS = ["adss", "opgw"].flatMap((made) => [
  ...followed(made, "clamp", "fitting", "hardware", "accessories", "dead end", "tension clamp", "suspension clamp", "down lead clamp", "vibration damper"), ...["clamp", "for", "dead end"].map((word) => `${word} ${made}`),
]);
const EMPTY_REELS = ["wooden cable reel", "plywood cable reel", "steel cable reel", "plastic cable reel", "empty cable reel", "cable reel bobbin", "cable reel drum"];
const POWER_CORD = ["power cord", "extension cord", "extension lead", "extension cable", "cable reel", "cord set", "mains lead", "rallonge", "enrouleur", "cordon secteur", "cordon d'alimentation", "cordon d’alimentation"];

/** Words that need "cable" or "wire" beside them are `terms`; codes that are always a cable are `sure`. */
const CABLE_TYPES: FilterNode[] = [
  type("power", ["Power cables", "Câbles d’énergie", "كابلات الطاقة", "电力电缆"], {
    terms: ["power", "utility", "energy cable", "energie", "puissance", "distribution", "transmission"],
    sure: ["yjv", "yjlv", "yjv22", "yjlv22", "yjv32", "vv22", "n2xy", "n2xby", "na2xy", "nyy", "nayy", "nycy", "nyby", "r2v", "ro2v", "n2xsy", "na2xsy", "mv-105", "mv105"],
    except: ["solar power", "wind power", "signal transmission", "data transmission", ...followed("power", "supply", "cord", "tool", "strip", "over ethernet", "limited", "plant", "station", "adapter", "bank", "charger", "generation")],
  }, [
    type("low-voltage", ["Low voltage (0.6/1 kV)", "Basse tension (0,6/1 kV)", "جهد منخفض (0.6/1 ك.ف)", "低压（0.6/1 kV）"], {
      terms: ["low voltage", "low tension", "low and medium voltage", "low & medium voltage", "basse tension", "lv", "lt", "bt", "0.6", "0.6kv", "1kv", "1 kv", "600/1000v", "600/1000 v"],
      sure: ["n2xy", "na2xy", "nyy", "nayy", "r2v", "ro2v"],
      both: [["0.6/1", "0.6/1kv", "0.6/1 kv", "600/1000v", "600/1000 v"], ["xlpe", "swa", "sta", "armoured", "armored"]],
    }),
    type("medium-voltage", ["Medium voltage (3 to 36 kV)", "Moyenne tension (3 à 36 kV)", "جهد متوسط (3 إلى 36 ك.ف)", "中压（3 至 36 kV）"], {
      // "HT" is what India calls 3 to 33 kV.
      terms: ["medium voltage", "medium high voltage", "medium and high voltage", "medium & high voltage", "moyenne tension", "mv", "mt", "hta", "ht", "high tension", ...MEDIUM_KV],
      sure: ["n2xsy", "na2xsy", "mv-105", "mv105"],
      both: [["moyenne tension", ...MEDIUM_KV], ["cable"]],
      except: [...NOT_CABLES, "bundled cable", "abc cable", "submarine cable", "mining cable", "heating cable"],
    }),
    type("high-voltage", ["High & extra-high voltage (over 36 kV)", "Haute et très haute tension (plus de 36 kV)", "جهد عالٍ وفائق (أكثر من 36 ك.ف)", "高压与超高压（36 kV 以上）"], {
      terms: ["high voltage", "extra high voltage", "ultra high voltage", "haute tension", "hv", "ehv", "uhv", "hvdc", "htb", ...HIGH_KV],
      both: [["hv", "ehv", ...HIGH_KV], ["cable"]],
      except: ["medium high voltage", ...NOT_CABLES, "submarine cable systems"],
    }),
  ]),
  type("building", ["House & building wires", "Fils et câbles domestiques et bâtiment", "أسلاك المنازل والمباني", "家装与建筑电线"], {
    terms: ["building", "house", "housing", "housewire", "domestic", "household", "residential", "electric wire", "electrical wire", "batiment", "domestique", "fil electrique", "fils electriques"],
    sure: ["thhn", "thwn", "thwn-2", "xhhw", "xhhw-2", "nm-b", "romex", "nym", "nyaf", "bv wire", "bv cable", "bvr", "bvv", "bvvb", "polycab green wire", "twin and earth", "twin & earth", "6242y", "6243y", ...["h07v-k", "h07v-u", "h07v-r", "h05v-k", "h05v-u"].flatMap((code) => [code, code.replace("-", "")])],
    both: [["450/750v", "450/750 v", "iec 60227"], ["wire", "fil"]],
    except: [...["electric wire", "electric wires", "electrical wire", "electrical wires"].flatMap((wire) => [`${wire} and cable`, `${wire} & cable`]), "electrical wire harness", "electric wire harness"],
  }),
  type("flexible", ["Rubber & flexible cables", "Câbles souples et caoutchouc", "كابلات مرنة ومطاطية", "橡套与软电缆"], {
    terms: ["rubber", "flexible", "souple", "caoutchouc", "elastomeric", "flex"],
    sure: ["h07rn-f", "h07rnf", "h05rn-f", "h05rnf", "h05rr-f", "h05rrf", "h05vv-f", "h05vvf", "h03vv-f", "rvv", "sjoow", "soow", "sjtw", "stoow", "flexible cord"],
    except: ["flexible conduit", "flexible busbar"],
  }),
  type("overhead", ["Overhead lines", "Lignes aériennes", "الخطوط الهوائية", "架空线缆"], {
    terms: ["overhead", "aerial", "aerien", "aeriens", "aerienne"],
    sure: ["acar", "acss"],
    except: ["overhead crane", "aerial fiber", "aerial fibre", "aerial optical", "aerial optic"],
  }, [
    type("aac", ["AAC conductors (aluminum)", "Conducteurs AAC (aluminium)", "موصلات AAC (ألومنيوم)", "AAC 铝绞线"], {
      sure: ["aac", "all aluminum conductor", "all aluminium conductor", "all aluminum stranded conductor", "all aluminium stranded conductor"],
    }),
    type("aaac", ["AAAC conductors (aluminum alloy)", "Conducteurs AAAC (almélec)", "موصلات AAAC (سبيكة ألومنيوم)", "AAAC 铝合金绞线"], {
      sure: ["aaac", "all aluminum alloy conductor", "all aluminium alloy conductor", "all aluminum alloy", "all aluminium alloy", "almelec"],
    }),
    type("acsr", ["ACSR conductors (steel-reinforced)", "Conducteurs ACSR (aluminium-acier)", "موصلات ACSR (مقواة بالفولاذ)", "ACSR 钢芯铝绞线"], {
      sure: ["acsr", "aluminum conductor steel reinforced", "aluminium conductor steel reinforced", "conductor steel reinforced", "aluminium acier"],
    }),
    type("abc", ["Aerial bundled cables (ABC)", "Câbles aériens torsadés", "كابلات هوائية مجدولة (ABC)", "架空集束电缆（ABC）"], {
      terms: ["abc", "bundled", "bunched"],
      sure: ["abc cable", "abc conductor", "abc wire", "aerial bundled", "aerial bunched", "jklyj", "nfa2x", "cable torsade", "cables torsades", "torsade aerien"],
      both: [["torsade", "torsades", "pretorsade", "pretorsades"], ["alu", "aluminium", "aerien", "aeriens", "basse tension"]],
      except: ["for abc cable", "abc cable clamp", "abc cable connector", "abc cable accessories"],
    }),
    type("service-drop", ["Service drop cables", "Câbles de branchement aérien", "كابلات توصيل المشتركين", "接户电缆"], { terms: ["service drop", "branchement"], sure: ["service drop cable", "service drop wire", "service drop conductor", "service drop duplex", "service drop triplex", "service drop quadruplex", "airdac"] }),
  ]),
  type("bare", ["Bare conductors", "Conducteurs nus", "موصلات عارية", "裸导线"], {
    sure: ["bare conductor", "bare copper conductor", "bare copper wire", "bare copper cable", "bare aluminum conductor", "bare aluminium conductor", "bare stranded", "bare overhead", "bare wire", "conducteur nu", "conducteurs nus", "cable nu", "cables nus", "cuivre nu", "hard drawn copper"],
  }),
  type("control", ["Control cables", "Câbles de commande", "كابلات التحكم", "控制电缆"], {
    terms: ["control", "commande", "controle"],
    sure: ["kvv", "kvvp", "kvvr", "kvvrp", "kvv22", "kvvp2", "ysly", "ysly-jz", "ysly-oz"],
    except: ["remote control", "quality control", ...followed("control", "panel", "box", "cabinet", "switch", "unit")],
  }),
  type("instrumentation", ["Instrumentation cables", "Câbles d’instrumentation", "كابلات أجهزة القياس", "仪表电缆"], {
    terms: ["instrument", "instrumentation", "signal", "thermocouple"],
    sure: ["djyvp", "djypvp"],
    except: ["railway signal", "audio signal", "signal lamp"],
  }),
  type("data", ["Data & network cables", "Câbles réseau et informatique", "كابلات البيانات والشبكات", "数据与网络线缆"], {
    terms: ["data", "network", "networking", "ethernet", "lan", "structured cabling", "reseau", "informatique", "internet", "rj45", ...wordsOf([AUDIO_VIDEO])],
    sure: ["liycy", "liyy", "li2ycy", "rs485", "rs 485", "profibus", "profinet", "utp cable", "ftp cable", "stp cable", "sftp cable"],
    both: [network("5", "5e", "6", "6a", "7", "8"), ["cable", "wire", "cord", "cordon", "utp", "ftp", "stp", "sftp", "s/ftp", "f/utp", "u/utp", "u/ftp", "lan", "ethernet", "305m", "305 m", "1000ft", "1000 ft", "23awg", "24awg"]],
    except: ["ev charging cable", "electric vehicle charging cable", ...["connector", "plug", "jack", "keystone", "keystone jack", "coupler", "patch panel"].flatMap((part) => network("5", "5e", "6", "6a", "7", "8").flatMap((cat) => [`${part} ${cat}`, `${cat} ${part}`]))],
  }, [
    type("patch-cords", ["Network patch cords", "Cordons réseau RJ45", "كابلات توصيل الشبكة", "网络跳线"], { terms: ["patch cord", "patch cable", "patch lead", "cordon", "jumper"] }),
    AUDIO_VIDEO,
  ]),
  type("fiber", ["Fiber optics", "Fibre optique", "الألياف البصرية", "光纤光缆"], {
    terms: ["fiber", "fibre", "optical", "optic", "optique"],
    sure: [
      "fiber optic", "fibre optic", "fiber optics", "fibre optics", "fibre optique", "optical fiber", "optical fibre", "ftth", "sc/apc", "sc/upc", "lc/apc", "lc/upc",
      "gyta", "gyts", "gyta53", "gyta33", "gyxtw", "gyxtc8s", "gyfty", "gyftzy", "gyfta", "gjfjv", "gjfjh", "g652d", "g.652d", "g657a1", "g.657a1", "g657a2", "g.657a2",
    ],
    except: ["glass fiber", "glass fibre", "carbon fiber", "carbon fibre", "fibre de verre", "fiber reinforced", "fiber laser", "optical sensor"],
  }, [
    type("drop", ["FTTH drop cables", "Câbles de raccordement FTTH", "كابلات التوصيل المنزلي FTTH", "FTTH 入户光缆"], { terms: ["drop", "raccordement", "bow type", "butterfly"], sure: ["gjxfh", "gjxch", "gjyxch", "gjyxfch"] }),
    type("patch-cords", ["Fiber patch cords & pigtails", "Jarretières et pigtails optiques", "وصلات الألياف البصرية", "光纤跳线与尾纤"], {
      terms: ["patch cord", "patch cable", "patch lead", "pigtail", "jarretiere", "jumper"],
      sure: ["fiber patch cord", "fibre patch cord", "fiber pigtail", "jarretiere optique", "jarretieres optiques"],
      both: [["lc", "sc", "fc", "mpo", "mtp", "om1", "om2", "om3", "om4", "om5", "os2", "duplex", "simplex", "multimode", "single mode", "singlemode", "monomode"], ["patch cord", "patch cable", "patch lead", "pigtail", "jarretiere"]],
    }),
    type("aerial", ["Aerial fiber cables (ADSS, OPGW)", "Câbles optiques aériens (ADSS, OPGW)", "كابلات ألياف هوائية (ADSS وOPGW)", "架空光缆（ADSS、OPGW）"], {
      terms: ["aerial", "self supporting", "overhead", "aerien", "aeriens"],
      sure: ["adss", "opgw", "optical ground wire"],
      except: FIBER_FITTINGS,
    }),
    type("hardware", ["Fiber closures, boxes & connectors", "Boîtiers et connecteurs optiques", "علب ووصلات الألياف", "光纤接头盒、箱体与连接器"], {
      terms: ["closure", "splitter", "adapter", "adaptor", "distribution box", "termination box", "terminal box", "connector", "patch panel", "cabinet", "coupler", "attenuator", "distribution frame", "boitier", "tray"],
      sure: ["splice closure", "plc splitter", "optical distribution frame", "fiber closure"],
    }),
  ]),
  type("coaxial", ["Coaxial cables", "Câbles coaxiaux", "كابلات محورية", "同轴电缆"], {
    terms: ["antenna", "antenne", "rf"],
    sure: ["coaxial cable", "coaxial", "coax", "hochfrequenzkabel", ...["6", "11", "58", "59", "174", "178", "179", "213", "214", "316"].flatMap((n) => [`rg${n}`, `rg ${n}`]), ...["195", "240", "400"].flatMap((n) => [`lmr${n}`, `lmr ${n}`])],
    except: ["coaxial connector", "coax connector"],
  }),
  type("telecom", ["Telecom cables", "Câbles télécom", "كابلات الاتصالات", "通信电缆"], { terms: ["telecom", "telecommunication", "communication", "telephone", "telephonique", "jelly filled"] }),
  type("solar", ["Solar & energy storage cables", "Câbles solaires et de stockage d’énergie", "كابلات الطاقة الشمسية وتخزين الطاقة", "光伏与储能电缆"], {
    terms: ["solar", "solaire", "photovoltaic", "photovoltaique", "pv", "energy storage"],
    sure: ["pv1-f", "pv1f", "h1z2z2-k", "h1z2z2k"],
    except: followed("solar", "panel", "light", "street light", "lamp", "kit", "system"),
  }),
  type("submarine", ["Submarine & offshore cables", "Câbles sous-marins et offshore", "كابلات بحرية مغمورة", "海底与海工电缆"], {
    terms: ["submarine", "subsea", "offshore", "undersea", "sous marin", "sous marins", "umbilical"],
  }),
  type("special", ["Special cables", "Câbles spéciaux", "كابلات خاصة", "特种电缆"], { terms: ["special", "specialty", "speciality", "speciaux", ...wordsOf(SPECIAL)], except: ["electric vehicle charger", "special offer"] }, SPECIAL),
  type("harness", ["Wire harnesses & cable assemblies", "Faisceaux et câbles assemblés", "ضفائر الأسلاك والكابلات المجمعة", "线束与线缆组件"], {
    terms: ["harness", "harnesses", "cable assembly", "cable assemblies", "wire assembly", "wire assemblies", "assembled cable"],
    sure: ["wire harness", "wire harnesses", "wiring harness", "wiring harnesses", "faisceau", "faisceaux"],
  }),
  type("cords", ["Power cords & extension cords", "Cordons d’alimentation et rallonges", "أسلاك التغذية والتمديد", "电源线与延长线"], { sure: POWER_CORD, except: EMPTY_REELS }),
  type("hook-up", ["Hook-up & panel wires", "Fils de câblage pour tableaux", "أسلاك التوصيل الداخلي واللوحات", "电子线与柜内配线"], {
    terms: ["hook up", "hookup", "panel wire", "equipment wire", "appliance wire", "internal wiring", "electronic wire"],
    sure: ["1007", "1015", "1061", "1430"].flatMap((n) => [`ul${n}`, `ul ${n}`]),
  }),
];

const WINDING = type("winding", ["Winding (magnet) wires", "Fils de bobinage émaillés", "أسلاك اللف المطلية بالمينا", "漆包绕组线"], {
  terms: ["enameled", "enamelled", "enamel wire", "magnet wire", "winding wire", "copper winding wire", "litz wire", "litz", "triple insulated wire", "bobinage", ...ENAMELED_FR],
  both: [COVERED, ["wire", "conductor", "strip"]],
});

/* ------------------------------------ Accessories and connectors ------------------------------------ */

const ACCESSORIES: FilterNode[] = [
  type("joints", ["Cable joints & terminations", "Jonctions et extrémités de câbles", "وصلات ونهايات الكابلات", "电缆接头与终端"], {
    sure: [
      "cable joint", "cable jointing", "jointing kit", "joint kit", "cable termination", "cable terminations", "termination kit", "splice kit", "splicing kit", "cable splice", "straight through joint", "stress cone",
      ...["heat shrink", "heat shrinkable", "cold shrink", "cold shrinkable"].flatMap((kind) => ["joint", "termination", "terminal", "cable terminal", "splice"].map((word) => `${kind} ${word}`)),
      "separable connector", "elbow connector", "extremite de cable", "extremites de cable", "boite de jonction souterraine",
    ],
  }),
  type("glands", ["Cable glands", "Presse-étoupes", "غدد الكابلات (جلاندات)", "电缆接头（格兰头）"], { sure: ["cable gland", "gland", "cable entry", "cord grip", "strain relief", "presse etoupe", "presses etoupes"] }),
  type("ties", ["Cable ties", "Colliers de câblage", "أربطة الكابلات", "扎带"], {
    sure: ["cable tie", "zip tie", "wire tie", "tie wrap", "self locking tie", "nylon tie", "cable strap", "collier de cablage", "colliers de cablage", "collier de serrage nylon", "colliers de serrage nylon", "collier nylon", "colliers nylon", "serre cable", "serre cables", "attache cable", "attaches cables", "attaches de cable", "rilsan"],
  }),
  type("trays", ["Cable trays & ladders", "Chemins et échelles à câbles", "حوامل وسلالم الكابلات", "电缆桥架与梯架"], {
    sure: ["cable tray", "cable ladder", "ladder tray", "mesh tray", "basket tray", "cable basket", "cable rack", "chemin de cable", "chemins de cable", "echelle a cable", "dalle marine", "dalles marines"],
  }, [
    type("ladder", ["Ladder trays", "Échelles à câbles", "سلالم الكابلات", "梯式桥架"], { terms: ["ladder", "echelle"] }),
    type("perforated", ["Perforated trays", "Chemins de câbles perforés", "حوامل كابلات مثقبة", "穿孔式桥架"], { terms: ["perforated", "perfore", "perfores", "dalle marine", "dalles marines", "slotted"] }),
    type("mesh", ["Wire mesh trays", "Chemins de câbles en fil", "حوامل كابلات شبكية", "网格桥架"], { terms: ["mesh", "basket", "en fil", "treillis"] }),
  ]),
  type("trunking", ["Cable trunking & ducts", "Goulottes et moulures", "مجاري الكابلات", "线槽与线管槽"], {
    sure: ["trunking", "wiring duct", "wire duct", "cable duct", "slotted duct", "raceway", "goulotte", "moulure electrique"],
    except: ["busbar trunking", "bus trunking", "busway trunking", "bus bar trunking"],
  }),
  type("conduit", ["Electrical conduits", "Conduits et gaines électriques", "مواسير التمديدات الكهربائية", "电工套管"], {
    sure: ["conduit", "emt", "liquid tight", "liquidtight", "icta", "gaine electrique", "gaines electriques", "gaine annelee", "gaines annelees", "tube irl", "tubes irl", "tube iro", "tubes iro"],
  }, [
    type("metal", ["Metal conduits", "Conduits métalliques", "مواسير معدنية", "金属套管"], { terms: ["metal", "metallic", "metallique", "metalliques", "steel", "emt", "imc", "gi", "galvanized", "galvanised", "aluminum", "aluminium", "acier"] }),
    type("plastic", ["Plastic conduits (PVC, nylon)", "Conduits plastiques (PVC, nylon)", "مواسير بلاستيكية (PVC ونايلون)", "塑料套管（PVC、尼龙）"], { terms: ["pvc", "upvc", "plastic", "nylon", "polyamide", "hdpe", "pp", "icta", "irl", "iro"], except: ["pvc coated"] }),
    type("flexible", ["Flexible conduits", "Gaines flexibles", "مواسير مرنة", "软管"], { terms: ["flexible", "corrugated", "liquid tight", "liquidtight", "annelee", "annelees", "icta", "souple"] }),
    type("fittings", ["Conduit fittings", "Raccords pour conduits", "وصلات المواسير الكهربائية", "套管接头"], { terms: ["fitting", "elbow", "coupling", "connector", "bushing", "locknut", "bend", "adapter", "accessories", "raccord"] }),
  ]),
  type("sleeves", ["Heat shrink tubes & sleeves", "Gaines thermorétractables et tressées", "أنابيب انكماش حراري وأكمام", "热缩管与套管"], {
    sure: [
      ...["heat shrink", "heat shrinkable", "cold shrink", "cold shrinkable", "shrink"].flatMap((kind) => ["tube", "tubing", "sleeve", "sleeving"].map((word) => `${kind} ${word}`)),
      "cable sleeve", "cable sleeving", "braided sleeve", "braided quartz sleeve", "quartz sleeve", "braided sleeving", "expandable sleeving", "insulation sleeve", "insulating sleeve", "insulation sleeving", "fiberglass sleeve", "fiberglass sleeving", "wire loom", "split loom", "spiral wrap",
      "gaine thermo", "gaines thermo", "thermoretractable", "gaine tressee", "gaines tressees",
    ],
  }, [
    type("heat-shrink", ["Heat shrink", "Thermorétractable", "انكماش حراري", "热缩"], { terms: ["heat shrink", "heat shrinkable", "shrink tube", "shrink tubing", "thermoretractable", "gaine thermo", "gaines thermo"] }),
    type("cold-shrink", ["Cold shrink", "Rétractable à froid", "انكماش بارد", "冷缩"], { terms: ["cold shrink", "cold shrinkable", "retractable a froid"] }),
    type("braided", ["Braided sleeves", "Gaines tressées", "أكمام مضفرة", "编织套管"], { terms: ["braided", "expandable", "tressee", "tressees"], sure: ["braided quartz sleeve"] }),
    type("loom", ["Split loom & spiral wrap", "Gaines fendues et spiralées", "أكمام مشقوقة ولولبية", "开口波纹管与缠绕管"], {
      terms: ["loom", "spiral wrap", "corrugated", "spiralee"],
      sure: ["spiral binding", "spiral wrapping", "split corrugated", "slit corrugated", "split conduit", "slit conduit", "split flexible conduit"],
    }),
  ]),
  type("tapes", ["Electrical tapes", "Rubans isolants", "أشرطة عازلة", "电工胶带"], {
    sure: ["electrical tape", "insulating tape", "insulation tape", "pvc tape", "electrical insulation tape", "rubber tape", "self fusing", "self amalgamating", "mastic tape", "silicone tape", "kapton tape", "polyimide tape", "vinyl tape", "ruban isolant", "rubans isolants", "ruban adhesif isolant"],
  }),
  type("end-caps", ["End caps & breakouts", "Capuchons et trifurcations", "أغطية النهايات والتفريعات", "电缆端帽与分支套"], { sure: ["end cap", "cable cap", "cable sealing cap", "end sealing cap", "breakout boot", "cable breakout", "shrink cap", "shrink breakout", "capuchon"] }),
  type("clips", ["Cable clips & clamps", "Clips et fixations de câbles", "مشابك الكابلات", "电缆夹与固定件"], {
    sure: ["cable clip", "cable clamp", "cable cleat", "cable saddle", "cable hanger", "cable holder", "wire clip", "nail clip", "clip pour cable", "clips pour cable", "conduit clamp", "conduit clip"],
  }),
  type("markers", ["Cable markers & labels", "Repères et étiquettes de câbles", "علامات الكابلات", "电缆标识与标签"], {
    sure: ["cable marker", "wire marker", "cable label", "cable tag", "marker sleeve", "ferrule marker", "warning tape", "repere de cable", "reperes de cable", "grillage avertisseur"],
  }),
  type("line-hardware", ["Overhead line fittings", "Accessoires de lignes aériennes", "ملحقات الخطوط الهوائية", "架空线路金具"], {
    sure: [
      "line hardware", "line fitting", "overhead line accessories", "line accessories", "tension clamp", "suspension clamp", "anchoring clamp", "dead end", "preformed", "guy grip", "piercing connector", "parallel groove", "pg clamp", "anchor clamp", "strain clamp",
      "cross arm", "crossarm", "stay wire", "guy wire", "vibration damper", "spacer damper", "stockbridge damper", "abc accessories", "abc cable accessories", "abc cable clamp", "pince d'ancrage", "pince d’ancrage", "pinces d'ancrage", "pinces d’ancrage", "pince de suspension", "pinces de suspension", "connecteur a perforation", "connecteurs a perforation",
    ],
  }),
  type("drums", ["Cable drums & reels", "Tourets", "بكرات الكابلات", "电缆盘"], { sure: [...EMPTY_REELS, "wood reel", "wooden reel", "plywood reel", "plastic reel", "metal reel", "steel reel", "reel for wire", "reels for wire", "reels for cable", "cable drum", "cable spool", "wooden drum", "wire spool", "bobbin", "empty reel", "touret"] }),
];

const CONNECTORS: FilterNode[] = [
  type("lugs", ["Cable lugs & ferrules", "Cosses et embouts", "أطراف كابلات (كوس) وفيرول", "接线鼻与管形端子"], {
    sure: ["lug", "ferrule", "cosse", "cord end terminal", "embout", "embouts"],
    except: ["lug nut", "ferrule marker", "marker ferrule", "ceramic ferrule", "cosse de batterie", "cosses de batterie"],
  }),
  type("terminals", ["Crimp terminals", "Cosses à sertir", "أطراف كبس", "冷压端子"], {
    sure: ["crimp terminal", "crimping terminal", "ring terminal", "fork terminal", "spade terminal", "pin terminal", "bullet terminal", "quick disconnect", "insulated terminal", "non insulated terminal", "faston", "cold pressed terminal", "copper terminal", "cosse a sertir", "cosses a sertir", "cosse ronde"],
  }),
  type("terminal-blocks", ["Terminal blocks", "Borniers", "كتل التوصيل", "接线端子排"], {
    sure: ["terminal block", "din rail terminal", "terminal strip", "connector block", "barrier strip", "distribution block", "bornier", "bloc de jonction", "blocs de jonction"],
  }),
  type("wire-connectors", ["Wire connectors & splices", "Connecteurs de fils et épissures", "وصلات الأسلاك", "导线连接器"], {
    sure: ["wire connector", "wire nut", "push in connector", "lever connector", "lever nut", "splice connector", "quick connector", "quick wire connector", "butt connector", "butt splice", "wire splice", "scotch lock", "scotchlok", "twist on", "inline connector", "connecteur rapide", "connecteurs rapides"],
  }),
  type("circular", ["Circular & waterproof connectors", "Connecteurs circulaires et étanches", "موصلات دائرية ومقاومة للماء", "圆形与防水连接器"], {
    sure: ["circular connector", "aviation connector", "aviation plug", "waterproof connector", "connecteur circulaire", "connecteurs circulaires", "connecteur etanche", "connecteurs etanches", ...["m8", "m12", "m16", "m23"].flatMap((size) => [`${size} connector`, `${size} plug`, `connecteur ${size}`])],
  }),
  type("battery", ["Battery connectors & terminals", "Connecteurs et cosses de batterie", "موصلات وأطراف البطاريات", "电池连接器"], {
    sure: ["anderson", "battery connector", "battery terminal", "battery clamp", "battery clip", "forklift connector", "xt30", "xt60", "xt90", "sb50", "sb175", "cosse de batterie", "cosses de batterie"],
  }),
  type("solar", ["Solar connectors (MC4)", "Connecteurs solaires (MC4)", "موصلات شمسية (MC4)", "光伏连接器（MC4）"], {
    sure: ["mc4", "solar connector", "solar branch connector", "pv connector", "photovoltaic connector", "solar panel connector", "connecteur solaire", "connecteurs solaires"],
  }),
  type("data", ["Data & RF connectors (RJ45, BNC)", "Connecteurs réseau et RF (RJ45, BNC)", "موصلات بيانات وتردد راديوي (RJ45 وBNC)", "数据与射频连接器（RJ45、BNC）"], {
    sure: ["rj45 connector", "rj45 plug", "rj45 jack", "rj45 socket", "keystone", "modular plug", "bnc", "sma connector", "rf connector", "n type connector", "f connector", "coaxial connector", "coax connector", "usb connector", "hdmi connector", "d sub", "db9", "prise rj45", "connecteur rj45", "connecteurs rj45"],
  }),
  type("board", ["Board connectors (JST, pin headers)", "Connecteurs pour cartes (JST, barrettes)", "موصلات اللوحات الإلكترونية (JST)", "板对板与线对板连接器"], {
    sure: ["jst", "pin header", "female header", "box header", "wire to board", "board to board", "pcb connector", "molex", "dupont", "fpc connector", "ffc connector", "idc connector", "connector housing", "pitch connector"],
  }),
];

/* ------------------------------------ Equipment ------------------------------------ */

const SWITCHGEAR_KV = [...["medium voltage", "mv", "high voltage", "hv", "medium and high voltage", "medium & high voltage", "gas insulated", "metal clad", "metal enclosed", "gis", "sf6", "vacuum"], ...MEDIUM_KV, ...HIGH_KV].map((kind) => `${kind} switchgear`);
const VACUUM_BREAKERS = ["vacuum circuit breaker", "vacuum breaker", "sf6 circuit breaker", "sf6 breaker", "disjoncteur a vide", "disjoncteurs a vide", "disjoncteur sf6", "high voltage circuit breaker", "medium voltage circuit breaker"];
const FUSE_CUTOUTS = ["fuse cutout", "fuse cut out", "dropout fuse", "drop out fuse", "cutout fuse", "cut out fuse", "expulsion fuse", "high voltage fuse", "hv fuse"];
const OUTDOOR_SWITCHES = ["high voltage disconnector", "high voltage disconnect switch", "outdoor disconnector", "outdoor disconnect switch", "high voltage isolator", "high voltage isolating switch", "high voltage load break switch", "gang operated switch", "sf6 load break switch"];

const LINE_SWITCHES = ["load break switch", "disconnector", "disconnect switch", "isolator", "isolator switch", "sectionneur", "interrupteur sectionneur"];
const RATED_KV = ["10", "11", "12", "15", "20", "22", "24", "30", "33", "35", "36", "40.5"].flatMap((n) => spelled(n, "kv"));

const LOW_VOLTAGE: FilterNode[] = [
  type("mcb", ["Miniature circuit breakers (MCB)", "Disjoncteurs modulaires (MCB)", "قواطع مصغرة (MCB)", "微型断路器（MCB）"], {
    sure: ["mcb", "miniature circuit breaker", "mini circuit breaker", "disjoncteur modulaire", "disjoncteurs modulaires", "disjoncteur divisionnaire", "disjoncteurs divisionnaires"],
  }),
  type("mccb", ["Molded case circuit breakers (MCCB)", "Disjoncteurs boîtier moulé (MCCB)", "قواطع مقولبة (MCCB)", "塑壳断路器（MCCB）"], { sure: ["mccb", "molded case", "moulded case", "boitier moule", "boitiers moules"] }),
  type("acb", ["Air circuit breakers (ACB)", "Disjoncteurs ouverts (ACB)", "قواطع هوائية (ACB)", "框架断路器（ACB）"], { sure: ["acb", "air circuit breaker", "universal circuit breaker", "disjoncteur ouvert", "disjoncteurs ouverts", "disjoncteur a air"] }),
  type("rcd", ["Residual current devices (RCD, RCBO)", "Protection différentielle (RCD, RCBO)", "أجهزة التيار المتبقي (RCD، RCBO)", "漏电保护器（RCD、RCBO）"], {
    sure: ["rcd", "rccb", "rcbo", "elcb", "residual current", "earth leakage", "leakage circuit breaker", "differentiel", "differentielle", "interrupteur differentiel", "disjoncteur differentiel"],
  }),
  type("contactors", ["Contactors", "Contacteurs", "الكونتاكتورات", "接触器"], { sure: ["contactor", "contacteur"], except: ["vacuum contactor"] }),
  type("relays", ["Relays & timers", "Relais et minuteries", "المرحلات والمؤقتات", "继电器与定时器"], { sure: ["relay", "relais", "time switch", "timer", "minuterie", "horloge programmable"] }),
  type("fuses", ["Fuses & holders", "Fusibles et porte-fusibles", "المصهرات وحواملها", "熔断器与底座"], { sure: ["fuse", "fusible", "porte fusible", "coupe circuit"], except: [...FUSE_CUTOUTS, "coupe circuit aerien"] }),
  type("spd", ["Surge protection devices (SPD)", "Parafoudres basse tension (SPD)", "أجهزة الحماية من زيادة الجهد (SPD)", "浪涌保护器（SPD）"], {
    sure: ["spd", "surge protective device", "surge protection device", "surge protector", "surge suppressor", "parafoudre"],
    both: [["surge arrester", "surge arrestor"], ["din rail", "type 1", "type 2", "1p", "2p", "3p", "4p"]],
    except: ["surge protector power strip", "surge protector strip", "parafoudre hta", "parafoudre moyenne tension"],
  }),
  type("disconnectors", ["Isolators & disconnectors", "Sectionneurs et interrupteurs-sectionneurs", "مفاتيح الفصل والعزل", "隔离开关与负荷开关"], {
    sure: ["isolator switch", "isolating switch", "isolator", "disconnector", "switch disconnector", "disconnect switch", "load break switch", "knife switch", "fuse switch", "sectionneur", "interrupteur sectionneur", "interrupteurs sectionneurs"],
    except: [...OUTDOOR_SWITCHES, ...LINE_SWITCHES.flatMap((kind) => RATED_KV.flatMap((size) => [`${size} ${kind}`, `${kind} ${size}`])), "signal isolator", "battery isolator"],
  }),
  type("ats", ["Transfer switches (ATS)", "Inverseurs de source (ATS)", "مفاتيح التحويل (ATS)", "双电源转换开关（ATS）"], {
    sure: ["ats", "transfer switch", "changeover switch", "change over switch", "inverseur de source", "inverseurs de source"],
    except: ["with ats", "and ats", "& ats", "avec ats", "ats function", "ats generator", "ats controller"],
  }),
  type("boards", ["Distribution boards & panels", "Tableaux et armoires électriques", "لوحات التوزيع الكهربائية", "配电箱与配电柜"], {
    sure: [
      "distribution board", "distribution panel", "panel board", "panelboard", "switchboard", "electrical panel", "electric panel", "control panel", "distribution box", "distribution cabinet", "switchgear panel", "consumer unit", "load center", "power cabinet",
      "ggd", "gck", "gcs", "mns", "tableau electrique", "tableaux electriques", "tableau de distribution", "tableaux de distribution", "armoire electrique", "armoires electriques", "coffret electrique", "coffrets electriques", "tgbt",
    ],
    except: ["fiber distribution box", "fiber optic distribution box", "fibre distribution box", "optical distribution box", "ftth distribution box", "electric panel heater"],
  }),
  type("enclosures", ["Enclosures & junction boxes", "Coffrets et boîtes de dérivation", "علب وخزائن كهربائية", "电气箱体与接线盒"], {
    sure: ["enclosure", "junction box", "terminal box", "electrical box", "switch box", "back box", "outlet box", "meter box", "floor box", "server rack", "network cabinet", "rack cabinet", "boite de derivation", "boites de derivation", "boite d'encastrement", "boite d’encastrement", "coffret", "baie de brassage", "baies de brassage"],
    except: ["fiber terminal box", "fiber optic terminal box", "optical terminal box", "ftth terminal box", "fiber enclosure"],
  }),
  type("busway", ["Busbars & busway", "Jeux de barres et canalisations préfabriquées", "قضبان التوزيع ومجاري القضبان", "母线与母线槽"], {
    sure: ["busbar", "bus bar", "busway", "bus duct", "busduct", "jeu de barres", "jeux de barres", "canalisation prefabriquee", "canalisations prefabriquees"],
  }),
  type("motor-control", ["Motor starters & control centers", "Démarreurs et commande moteur", "بادئات ومراكز التحكم في المحركات", "电机启动与控制中心"], {
    sure: ["motor starter", "soft starter", "magnetic starter", "dol starter", "star delta starter", "motor control center", "motor control centre", "mcc", "motor protection", "motor protector", "mpcb", "demarreur"],
  }),
  type("capacitors", ["Capacitors & power factor correction", "Condensateurs et compensation", "المكثفات وتحسين معامل القدرة", "电容器与无功补偿"], {
    sure: ["capacitor", "power factor correction", "reactive power", "condensateur", "compensation d'energie", "compensation d’energie"],
  }),
  type("meters", ["Energy meters", "Compteurs d’énergie", "عدادات الطاقة", "电能表与仪表"], {
    sure: ["energy meter", "electricity meter", "electric meter", "kwh meter", "power meter", "smart meter", "panel meter", "ammeter", "voltmeter", "multifunction meter", "watt hour meter", "prepaid meter", "prepayment meter", "compteur d'energie", "compteur d’energie", "compteurs d'energie", "compteurs d’energie", "compteur electrique", "compteurs electriques"],
  }),
];

const MEDIUM_VOLTAGE: FilterNode[] = [
  type("switchgear", ["MV & HV switchgear", "Cellules moyenne et haute tension", "خلايا الجهد المتوسط والعالي", "中高压开关柜"], {
    sure: [...SWITCHGEAR_KV, "kyn28", "kyn28a", "hxgn", "xgn", "cellule moyenne tension", "cellules moyenne tension", "cellule hta", "cellules hta"],
    both: [["switchgear"], [...MEDIUM_KV, ...HIGH_KV]],
  }),
  type("ring-main-units", ["Ring main units (RMU)", "Cellules RMU", "وحدات الحلقة الرئيسية (RMU)", "环网柜（RMU）"], { sure: ["ring main unit", "ring main", "rmu", "rm6", "sm6"] }),
  type("breakers", ["Vacuum & SF6 circuit breakers", "Disjoncteurs à vide et SF6", "قواطع مفرغة وقواطع SF6", "真空与 SF6 断路器"], { sure: [...VACUUM_BREAKERS, "vcb", "vs1", "vd4", "zn63", "zn63a", "zn85", "zw32", "recloser", "vacuum interrupter", "vacuum contactor"] }),
  type("insulators", ["Insulators & bushings", "Isolateurs et traversées", "العوازل الكهربائية", "绝缘子与套管"], { sure: ["insulator", "isolateur", "transformer bushing", "wall bushing", "porcelain bushing"], except: ["insulator washer"] }),
  type("arresters", ["Surge & lightning arresters", "Parafoudres HTA", "مانعات الصواعق للشبكات", "避雷器"], {
    sure: ["lightning arrester", "lightning arrestor", "lighting arrester", "lighting arrestor", "surge arrester", "surge arrestor", "zinc oxide arrester", "polymer arrester", "parafoudre hta", "parafoudre moyenne tension"],
    except: ["din rail surge arrester", "din rail surge arrestor"],
  }),
  type("line-switches", ["Fuse cutouts & outdoor switches", "Coupe-circuits et interrupteurs aériens", "قواطع الصهيرة والمفاتيح الخارجية", "跌落式熔断器与户外开关"], { sure: [...FUSE_CUTOUTS, ...OUTDOOR_SWITCHES, "coupe circuit aerien"], both: [LINE_SWITCHES, RATED_KV] }),
];

const TRANSFORMERS: FilterNode[] = [
  type("distribution", ["Distribution & power transformers", "Transformateurs de distribution et de puissance", "محولات التوزيع والقدرة", "配电与电力变压器"], { terms: ["distribution", "power", "puissance", "pole mounted", "pad mounted"], both: [["transformer", "transformateur", "trafo"], [...MEDIUM_KV, ...HIGH_KV]], except: ["power supply", "power frequency", ...["current", "potential", "voltage", "instrument", "measuring", "testing", "test", "earthing", "grounding"].map((kind) => `${kind} transformer`), ...["courant", "tension", "mesure"].flatMap((kind) => [`transformateur de ${kind}`, `transformateurs de ${kind}`])] }),
  type("oil", ["Oil-immersed transformers", "Transformateurs immergés dans l’huile", "محولات مغمورة بالزيت", "油浸式变压器"], { terms: ["oil", "oil immersed", "immerge", "immerges", "huile"], except: ["oil free"] }),
  type("dry", ["Dry-type transformers", "Transformateurs secs", "محولات جافة", "干式变压器"], { terms: ["dry", "dry type", "cast resin", "epoxy resin", "sec", "secs", "resine"] }),
  type("substations", ["Compact substations", "Postes préfabriqués", "محطات محولات مدمجة", "箱式变电站"], {
    sure: ["substation", "poste prefabrique", "postes prefabriques", "poste de transformation", "postes de transformation", "poste transformateur"],
    except: ["for substation", "substation connector", "substation structure", "substation steel structure", "substation automation"],
  }),
  type("instrument", ["Instrument transformers (CT, VT)", "Transformateurs de mesure (TC, TP)", "محولات القياس (CT، VT)", "互感器（CT、VT）"], {
    sure: ["current transformer", "potential transformer", "instrument transformer", "voltage transformer", "transformateur de courant", "transformateurs de courant", "transformateur de mesure", "transformateurs de mesure"],
    except: ["low voltage transformer", "high voltage transformer", "medium voltage transformer", "high current transformer"],
  }),
  type("isolation", ["Isolation transformers", "Transformateurs d’isolement", "محولات عزل", "隔离变压器"], { terms: ["isolation", "isolating", "isolement"] }),
  type("control", ["Control & low-voltage transformers", "Transformateurs de commande et basse tension", "محولات تحكم وجهد منخفض", "控制与低压变压器"], { terms: ["control", "commande", "low voltage", "basse tension", "toroidal", "torique", "machine tool", "din rail", "lighting"] }),
  type("auto", ["Autotransformers & variacs", "Autotransformateurs et variacs", "محولات ذاتية", "自耦变压器与调压器"], { sure: ["autotransformer", "auto transformer", "variac", "variable transformer", "autotransformateur"] }),
];

const EARTHING: FilterNode[] = [
  type("rods", ["Ground rods", "Piquets de terre", "قضبان التأريض", "接地棒"], { sure: ["ground rod", "grounding rod", "earth rod", "earthing rod", "piquet de terre", "piquets de terre", "copper bonded rod", "copper clad steel rod"] }),
  type("lightning", ["Lightning rods & protection", "Paratonnerres", "مانعات الصواعق", "避雷针与防雷"], {
    sure: ["lightning rod", "lightning conductor", "lightning protection", "air terminal", "down conductor", "paratonnerre", "ese lightning", "lighting protection", "lighting rod"],
    except: ["lightning protection box"],
  }),
  type("welding", ["Exothermic welding", "Soudure aluminothermique", "اللحام الطارد للحرارة", "放热焊接"], { sure: ["exothermic", "cadweld", "aluminothermique"] }),
];

const GENERATORS = ["generator", "genset", "generating set", "groupe electrogene", "groupes electrogenes", "generateur"];
const POWER_SUPPLY: FilterNode[] = [
  type("diesel", ["Diesel generators", "Groupes électrogènes diesel", "مولدات ديزل", "柴油发电机组"], { both: [["diesel"], GENERATORS] }),
  type("gasoline", ["Gasoline & inverter generators", "Groupes électrogènes à essence et Inverter", "مولدات بنزين وإنفرتر", "汽油与变频发电机"], { both: [["gasoline", "petrol", "essence", "inverter generator"], GENERATORS] }),
  type("gas", ["Gas generators", "Groupes électrogènes à gaz", "مولدات غاز", "燃气发电机组"], { both: [["natural gas", "gas generator", "gas genset", "gaseous", "lpg", "biogas", "gaz"], GENERATORS], sure: ["gas engine"] }),
  type("generator-parts", ["Alternators & generator parts", "Alternateurs et pièces de groupes", "مولدات تيار متردد وقطع المولدات", "交流发电机与配件"], {
    sure: ["alternator", "alternateur", "generator part", "generator spare part", "generator controller", "genset controller", "generator avr"],
  }),
  type("ups", ["Uninterruptible power supplies (UPS)", "Onduleurs de secours (UPS)", "مزودات الطاقة غير المنقطعة (UPS)", "不间断电源（UPS）"], { sure: ["ups", "uninterruptible power", "uninterrupted power", "alimentation sans interruption", "alimentations sans interruption"] }),
  type("stabilizers", ["Voltage stabilizers", "Stabilisateurs de tension", "منظمات الجهد", "稳压器"], { sure: ["stabilizer", "stabiliser", "voltage regulator", "stabilisateur de tension", "stabilisateurs de tension", "regulateur de tension", "regulateurs de tension"] }),
  type("switching", ["Switching power supplies & LED drivers", "Alimentations à découpage et drivers LED", "مزودات طاقة تحويلية ومشغلات LED", "开关电源与 LED 驱动"], {
    sure: [
      ...["switching", "switch mode", "switched mode", "din rail", "dc", "ac dc", "ac/dc", "led", "industrial"].flatMap((kind) => [`${kind} power supply`, `${kind} power supplies`]),
      "smps", "led driver", "power supply unit", "alimentation a decoupage", "alimentations a decoupage", "alimentation led", "driver led", "drivers led",
    ],
  }),
  type("adapters", ["Adapters & chargers", "Adaptateurs et chargeurs", "المحولات والشواحن", "适配器与充电器"], {
    sure: ["power adapter", "power adaptor", "ac adapter", "ac dc adapter", "ac/dc adapter", "charger", "chargeur", "adaptateur secteur", "adaptateurs secteur"],
    except: ["ev charger", "ev car charger", "electric vehicle charger", "electric car charger"],
  }),
  type("frequency-drives", ["Variable frequency drives (VFD)", "Variateurs de fréquence", "مغيرات السرعة (VFD)", "变频器（VFD）"], {
    sure: ["vfd", "variable frequency drive", "variable speed drive", "frequency inverter", "frequency converter", "ac drive", "variateur de vitesse", "variateurs de vitesse", "variateur de frequence", "variateurs de frequence"],
  }),
  type("ev-chargers", ["EV chargers", "Bornes de recharge pour véhicules électriques", "شواحن السيارات الكهربائية", "电动汽车充电桩"], {
    sure: ["ev charger", "ev car charger", "ev charging station", "ev charging pile", "charging pile", "charging station", "wallbox", "wall box charger", "electric vehicle charger", "electric car charger", "evse", "borne de recharge", "bornes de recharge"],
  }),
];

const SOLAR_STORAGE: FilterNode[] = [
  type("panels", ["Solar panels", "Panneaux solaires", "الألواح الشمسية", "太阳能板"], {
    sure: ["solar panel", "solar module", "solar cell", "pv module", "pv panel", "photovoltaic module", "photovoltaic panel", "panneau solaire", "panneaux solaires", "panneau photovoltaique", "panneaux photovoltaiques", "module photovoltaique", "modules photovoltaiques"],
    except: ["with solar panel", "for solar panel", "avec panneau solaire", ...followed("solar panel", "bracket", "mounting", "mount", "light", "cleaning", "connector", "cable", "clamp", "structure")],
  }),
  type("inverters", ["Inverters", "Onduleurs", "العاكسات", "逆变器"], {
    sure: ["inverter", "microinverter", "onduleur"],
    except: ["frequency inverter", "onduleur ups", "for inverter", "with inverter", ...followed("inverter", "generator", "welder", "welding", "air conditioner", "compressor", "battery", "technology", "motor")],
  }),
  type("batteries", ["Batteries", "Batteries", "البطاريات", "电池与蓄电池"], {
    sure: ["battery", "batterie", "accumulateur", "lifepo4", "powerwall", "power wall"],
    except: [
      "with battery", "avec batterie", "for battery", "chargeur de batterie", "chargeurs de batterie", "cosse de batterie", "cosses de batterie", "cable de batterie", "cables de batterie",
      ...followed("battery", "cable", "charger", "connector", "terminal", "clamp", "lug", "clip", "wire", "powered", "operated", "tester", "switch", "disconnect", "isolator", "harness", "lead", "backup"),
    ],
  }),
  type("systems", ["Solar systems & power stations", "Kits solaires et stations d’énergie", "أنظمة الطاقة الشمسية ومحطات الطاقة", "太阳能系统与储能电源"], {
    sure: ["solar system", "solar power system", "solar energy system", "solar home system", "solar kit", "solar power kit", "solar generator", "portable power station", "energy storage system", "bess", "off grid system", "hybrid system", "kit solaire", "kits solaires", "systeme solaire", "systemes solaires"],
  }),
  type("controllers", ["Charge controllers", "Régulateurs de charge", "منظمات الشحن", "太阳能控制器"], { sure: ["charge controller", "solar controller", "mppt controller", "pwm controller", "regulateur de charge", "regulateurs de charge"] }),
  type("mounting", ["Solar mounting & trackers", "Structures et trackers solaires", "هياكل تثبيت الألواح الشمسية", "光伏支架与跟踪器"], {
    sure: ["solar mounting", "solar mount", "solar bracket", "solar structure", "solar rail", "solar roof hook", "solar tracker", "pv mounting", "pv bracket", "photovoltaic bracket", "structure solaire", "structures solaires", ...followed("solar panel", "bracket", "mounting", "mount", "structure", "clamp")],
  }),
];

/* ------------------------------------ Switches, sockets, lights ------------------------------------ */

const WIRING_DEVICES: FilterNode[] = [
  type("wall-switches", ["Wall switches & dimmers", "Interrupteurs muraux et variateurs", "مفاتيح الحائط ومخفتات الإضاءة", "墙壁开关与调光器"], {
    terms: ["switch", "interrupteur"],
    sure: ["wall switch", "light switch", "modular switch", "touch switch", "dimmer", "smart switch", "electrical switch", "electric switch", "gang switch", "interrupteur", "va et vient"],
    except: ["interrupteur differentiel", "interrupteurs differentiels", "interrupteur sectionneur", "interrupteurs sectionneurs", "interrupteur horaire", "interrupteur a bascule", "interrupteur a levier", "interrupteur de position", "interrupteurs aeriens", "interrupteur aerien"],
  }),
  type("sockets", ["Sockets & outlets", "Prises de courant", "المقابس", "插座"], {
    terms: ["socket", "prise"],
    sure: ["wall socket", "power socket", "electrical socket", "electric socket", "switch socket", "socket outlet", "outlet", "usb socket", "socket with usb", "floor socket", "schuko socket", "double socket", "twin socket", "universal socket", "multi socket", "uk socket", "eu socket", "british socket", "13a socket", "socket 13a", "16a socket", "socket 16a", "socket 13 amp", "13 amp socket", "receptacle", "gfci", "prise de courant", "prises de courant", "prise electrique", "prises electriques", "prise murale", "prises murales", "prise encastrable"],
    except: ["industrial socket", "industrial plug and socket", "industrial plug & socket", "prise industrielle", "prises industrielles", "prise de terre", "prise rj45", "lamp socket", "bulb socket", "relay socket", "extension socket", "outlet box", "outlet valve", "rj45 socket", ...["2", "3", "4", "5", "6", "8", "10", "12"].flatMap((n) => [`${n} outlet`, `${n} ac outlet`])],
  }),
  type("industrial-plugs", ["Industrial plugs & sockets (CEE)", "Fiches et prises industrielles (CEE)", "مقابس وقوابس صناعية (CEE)", "工业插头插座（CEE）"], {
    sure: ["industrial plug", "industrial plugs and sockets", "industrial socket", "cee plug", "cee socket", "iec 60309", "iec60309", "commando socket", "commando plug", "prise industrielle", "prises industrielles", "fiche industrielle", "fiches industrielles"],
  }),
  type("plugs", ["Plugs & adapters", "Fiches et adaptateurs", "القوابس والمحولات", "插头与转换插头"], {
    terms: ["plug", "fiche"],
    sure: ["electrical plug", "power plug", "plug top", "plug adapter", "travel adapter", "3 pin plug", "2 pin plug", "schuko plug", "fiche electrique", "fiches electriques"],
    except: ["industrial plug", "aviation plug", "multi plug", "fiche industrielle", "fiches industrielles", "fiche technique"],
  }),
  type("power-strips", ["Power strips & extension sockets", "Multiprises et blocs de prises", "مشتركات كهربائية", "插排与延长插座"], {
    sure: ["power strip", "extension socket", "extension board", "socket strip", "multi socket", "multi plug", "pdu", "power distribution unit", "multiprise", "bloc de prises", "blocs de prises"],
  }),
];

const SWITCHES: FilterNode[] = [
  type("push-buttons", ["Push buttons", "Boutons-poussoirs", "أزرار الضغط", "按钮开关"], { sure: ["push button", "pushbutton", "button switch", "emergency stop", "momentary switch", "bouton poussoir", "boutons poussoirs", "arret d'urgence", "arret d’urgence"] }),
  type("limit", ["Limit switches", "Fins de course", "مفاتيح نهاية المشوار", "限位开关"], { terms: ["limit"], sure: ["limit switch", "position switch", "travel switch", "fin de course", "fins de course", "interrupteur de position"] }),
  type("rocker", ["Rocker switches", "Interrupteurs à bascule", "مفاتيح قلابة", "翘板开关"], { sure: ["rocker switch", "interrupteur a bascule", "interrupteurs a bascule"] }),
  type("toggle", ["Toggle switches", "Interrupteurs à levier", "مفاتيح ذات ذراع", "钮子开关"], { sure: ["toggle switch", "interrupteur a levier", "interrupteurs a levier"] }),
  type("rotary", ["Rotary & cam switches", "Commutateurs rotatifs et à cames", "مفاتيح دوّارة", "旋转与凸轮开关"], { sure: ["rotary switch", "cam switch", "selector switch", "key switch", "commutateur rotatif", "commutateurs rotatifs", "commutateur a cames", "commutateurs a cames"] }),
  type("micro", ["Micro & tactile switches", "Microrupteurs et touches", "مفاتيح دقيقة ولمسية", "微动与轻触开关"], { terms: ["micro"], sure: ["micro switch", "microswitch", "tactile switch", "tact switch", "microrupteur"] }),
  type("indicators", ["Indicator lights & buzzers", "Voyants et avertisseurs", "مصابيح البيان وأجهزة التنبيه", "指示灯与蜂鸣器"], {
    sure: ["indicator light", "indicator lamp", "pilot lamp", "pilot light", "signal lamp", "signal light", "signal tower", "tower light", "stack light", "warning light", "buzzer", "voyant"],
    except: ["traffic signal light"],
  }),
];

/** A light under every name buyers use: "flood light", "LED flood lamp". */
const lights = (...kinds: string[]) => kinds.flatMap((kind) => [`${kind} light`, `${kind} lamp`, `${kind} lighting`, `${kind} led light`]);
const NOT_LIGHTS = [...wordsOf([{ terms: SWITCHES.at(-1)!.sure }]), "traffic light", "light switch", "light weight", "light duty", "lighting arrester", "lighting arrestor", "lighting protection", "lighting rod", "lighting transformer", "lighting cable", "lighting wire", "for lighting"];
const LIGHTING: FilterNode[] = [
  type("flood", ["Flood lights", "Projecteurs", "كشافات إضاءة", "泛光灯"], { sure: [...lights("flood", "stadium", "high mast"), "floodlight", "projecteur led", "projecteurs led", "projecteur solaire", "projecteurs solaires"] }),
  type("street", ["Street lights", "Éclairage public", "إنارة الشوارع", "路灯"], { sure: [...lights("street", "road"), "streetlight", "lampadaire", "eclairage public"] }),
  type("high-bay", ["High bay & industrial lights", "Éclairage industriel (high bay)", "إضاءة صناعية (هاي باي)", "工矿灯与工业照明"], {
    sure: [...lights("high bay", "low bay", "industrial", "ufo", "tri proof", "triproof", "explosion proof", "canopy", "gas station"), "highbay", "high bay", "eclairage industriel", "armature etanche", "armatures etanches"],
  }),
  type("indoor", ["Panels, downlights & tubes", "Dalles, spots et tubes", "ألواح وسبوت وأنابيب إضاءة", "面板灯、筒灯与灯管"], {
    sure: [...lights("panel", "track", "linear", "batten", "recessed", "tube"), "downlight", "down light", "spotlight", "spot light", "led tube", "led panel", "t8 tube", "t5 tube", "dalle led", "dalles led", "spot led", "spots led", "tube led", "tubes led", "reglette led", "reglettes led"],
    except: ["solar panel light"],
  }),
  type("ceiling", ["Ceiling, wall & pendant lights", "Plafonniers, appliques et suspensions", "إضاءة السقف والجدران", "吸顶灯、壁灯与吊灯"], {
    sure: [...lights("ceiling", "wall", "pendant", "table", "floor", "desk"), "chandelier", "plafonnier", "applique murale", "appliques murales"],
    except: ["wall light switch", "ceiling fan light"],
  }),
  type("strips", ["LED strips & neon", "Rubans LED et néon", "أشرطة LED ونيون", "LED 灯带与霓虹灯"], { sure: ["led strip", "strip light", "light strip", "ruban led", "rubans led", "neon flex", "led neon", "cob strip", "rope light"] }),
  type("string", ["String & decorative lights", "Guirlandes et éclairage décoratif", "أضواء زينة", "灯串与装饰灯"], { sure: [...lights("string", "fairy", "christmas", "curtain", "decorative", "holiday"), "guirlande lumineuse", "guirlandes lumineuses", "guirlande led", "guirlandes led"] }),
  type("bulbs", ["Bulbs", "Ampoules", "المصابيح (اللمبات)", "灯泡"], { sure: ["bulb", "ampoule", "halogen lamp"], except: ["bulb socket", "bulb holder"] }),
  type("solar", ["Solar lights", "Éclairage solaire", "إضاءة شمسية", "太阳能灯"], {
    sure: [...lights("solar", "solar street", "solar flood", "solar garden", "solar wall", "solar powered street", "solar led street", "solar panel"), "solar lantern", "solar led", "solar powered light", "light solar", "lights solar", "lamp solar", "lampadaire solaire", "lampadaires solaires", "eclairage solaire", "projecteur solaire", "projecteurs solaires"],
  }),
  type("garden", ["Garden & landscape lights", "Éclairage de jardin", "إضاءة الحدائق", "庭院与景观灯"], { sure: [...lights("garden", "lawn", "landscape", "bollard", "underground", "inground", "pool", "underwater"), "eclairage de jardin", "borne de jardin", "bornes de jardin"] }),
  type("emergency", ["Emergency lights & exit signs", "Éclairage de secours", "إضاءة الطوارئ", "应急灯与出口标志"], { sure: [...lights("emergency", "exit", "emergency exit"), "exit sign", "eclairage de secours", "bloc de secours", "blocs de secours", "baes"] }),
  type("portable", ["Work lights & flashlights", "Lampes de travail et torches", "مصابيح العمل والمصابيح اليدوية", "工作灯与手电筒"], { sure: [...lights("work", "camping", "head", "construction site"), "flashlight", "headlamp", "camping lantern", "lampe torche", "lampes torches", "lampe frontale", "lampes frontales"] }),
  type("parts", ["Light poles, holders & parts", "Mâts, douilles et composants", "أعمدة وحوامل ومكونات الإضاءة", "灯杆、灯座与配件"], {
    sure: ["light pole", "lighting pole", "lamp pole", "lamp post", "lamp holder", "lampholder", "lamp socket", "bulb holder", "bulb socket", "led module", "led chip", "led profile", "led aluminum profile", "led aluminium profile", "douille", "mat d'eclairage", "mat d’eclairage"],
  }),
];

const FANS: FilterNode[] = [
  type("ceiling", ["Ceiling fans", "Ventilateurs de plafond", "مراوح سقف", "吊扇"], { sure: ["ceiling fan", "ventilateur de plafond", "ventilateurs de plafond"] }),
  type("exhaust", ["Exhaust & ventilation fans", "Extracteurs et ventilation", "مراوح الشفط والتهوية", "排风扇"], { sure: ["exhaust fan", "ventilation fan", "extractor fan", "industrial fan", "extracteur d'air", "extracteur d’air", "extracteurs d'air", "extracteurs d’air"] }),
  type("portable", ["Stand, table & wall fans", "Ventilateurs sur pied, de table et muraux", "مراوح أرضية وطاولة وجدارية", "落地扇、台扇与壁扇"], { sure: ["stand fan", "pedestal fan", "table fan", "wall fan", "desk fan", "tower fan", "ventilateur sur pied", "ventilateurs sur pied"] }),
  type("cooling", ["Cooling fans for equipment", "Ventilateurs de refroidissement", "مراوح تبريد المعدات", "设备散热风扇"], { sure: ["axial fan", "cooling fan", "dc fan", "ac fan", "brushless fan", "ventilateur axial", "ventilateurs axiaux"] }),
];

/* ------------------------------------ Materials, tools, machines ------------------------------------ */

const MATERIALS: FilterNode[] = [
  type("rod", ["Copper & aluminum rod", "Fil machine cuivre et aluminium", "قضبان النحاس والألومنيوم للأسلاك", "铜杆与铝杆"], {
    sure: ["copper rod", "copper wire rod", "aluminum rod", "aluminium rod", "aluminum wire rod", "aluminium wire rod", "wire rod", "rod and wire", "fil machine"],
    except: ["copper rod earthing", "copper earth rod"],
  }),
  type("compounds", ["PVC, XLPE & LSZH compounds", "Compounds PVC, XLPE et LSZH", "مركبات PVC وXLPE وLSZH", "PVC、XLPE 与低烟无卤电缆料"], {
    sure: ["cable compound", "pvc compound", "pvc cable compound", "xlpe compound", "lszh compound", "lszh cable compound", "hffr compound", "pvc granule", "pvc granules", "granules pvc", "insulation compound", "sheathing compound", "semiconductive compound", "semi conductive compound"],
  }),
  type("tapes", ["Cable tapes, yarns & fillers", "Rubans, fils et bourrages pour câbles", "أشرطة وخيوط وحشوات الكابلات", "电缆带材、纱线与填充"], {
    sure: ["water blocking tape", "water blocking yarn", "mylar tape", "binder tape", "mica tape", "phlogopite", "cable filler", "pp filler", "semi conductive tape", "aramid yarn", "copper tape for cable", "steel tape for cable", "mica tape for cable", "mica cable tape"],
  }),
];

const TOOLS: FilterNode[] = [
  type("cable-tools", ["Cutting, crimping & pulling tools", "Outils de coupe, sertissage et tirage", "أدوات القص والكبس والسحب", "剪切、压接与牵引工具"], {
    sure: ["crimping tool", "crimper", "cable cutter", "wire cutter", "wire stripper", "cable stripper", "stripping tool", "cable puller", "cable pulling", "pulling grip", "cable roller", "cable jack", "fish tape", "fusion splicer", "fiber cleaver", "pince a sertir", "pinces a sertir", "pince a denuder", "pinces a denuder", "coupe cable", "coupe cables", "tire cable", "tire cables"],
  }),
  type("testers", ["Testers & measuring instruments", "Testeurs et appareils de mesure", "أجهزة الاختبار والقياس", "测试与测量仪器"], {
    sure: ["multimeter", "clamp meter", "insulation tester", "cable tester", "resistance tester", "transformer tester", "voltage tester", "voltage detector", "hipot tester", "cable fault", "fault locator", "megohmmeter", "megger", "oscilloscope", "otdr", "multimetre", "testeur", "pince amperemetrique", "pinces amperemetriques"],
  }),
];

const MACHINES: FilterNode[] = [
  type("making", ["Cable & wire making machines", "Machines de fabrication de câbles", "آلات تصنيع الكابلات", "电线电缆生产设备"], {
    terms: ["stranding", "extrusion", "extruder", "wire drawing", "twisting", "armoring", "armouring", "coiling", "annealing", "bunching", "cable making", "wire making", "cable manufacturing", "cable production", "taping", "braiding", "fabrication de cable"], sure: ["wire twister", "wire drawing line"],
  }),
  type("processing", ["Wire cutting, stripping & crimping machines", "Machines à couper, dénuder et sertir", "آلات قص وتقشير وكبس الأسلاك", "裁线、剥线与压接设备"], {
    terms: ["stripping", "cutting", "crimping", "harness", "terminal", "soldering", "labeling", "a denuder", "a sertir"],
    except: ["cable recycling", "scrap cable stripping"],
  }),
  type("laying", ["Cable laying & pulling equipment", "Équipements de pose et tirage de câbles", "معدات مد وسحب الكابلات", "电缆敷设与牵引设备"], { terms: ["laying", "pulling", "blowing", "winch", "puller"] }),
  type("recycling", ["Cable recycling machines", "Machines de recyclage de câbles", "آلات إعادة تدوير الكابلات", "废线缆回收设备"], { terms: ["recycling", "scrap", "granulator", "recyclage"] }),
];

/* ------------------------------------ Chips ------------------------------------ */

const EARTH_SIZES = ["0.75", "1", "1.5", "2.5", "4", "6", "10", "16", "25", "35"];
const section = (n: string) =>
  value(n, `${n} mm²`, [
    ...spelled(n, "mm2", "mm²", "sqmm", "sq mm", "sq.mm", "sq. mm", "mm"),
    `x ${n}`,
    // "3G2.5": three cores with an earth, 2.5 mm² each.
    ...["3", "4", "5", "7"].flatMap((count) => ["", "mm2", "mm²"].map((unit) => `${count}g${n}${unit}`)),
  ]);

const COUNT_WORDS: Record<string, string[]> = {
  "1": ["single core", "one core", "single conductor", "unipolaire", "monoconducteur"],
  "2": ["twin core", "two core", "2 wire"],
  "3": ["three core", "3 wire"],
  "4": ["four core"],
  "5": ["five core"],
};
/** Small cables count conductors, the large ones may be fiber optic. */
const cores = (n: string) =>
  value(
    n,
    [`${n} core${n === "1" ? "" : "s"}`, `${n} conducteur${n === "1" ? "" : "s"}${Number(n) > 5 ? " ou fibres" : ""}`, `عدد القلوب: ${n}`, `${n} 芯`],
    [...spelled(n, "core", "conductor", "conducteur", "fiber", "fibre", "fo"), `${n}c`, `${n} c`, `${n}f`, `${n} x`, ...["", "mm2", "mm²"].flatMap((unit) => EARTH_SIZES.map((size) => `${n}g${size}${unit}`)), ...(COUNT_WORDS[n] ?? [])],
    // "4x2x0.5" are four pairs, "+1x50" is the thinner neutral.
    [`${n} x 2 x`, `x ${n} x`, `+${n} x`, `+ ${n} x`],
  );

/** A rated voltage "U0/U" in kV, also found by the second figure alone. */
const kilovolts = (label: string, ...more: string[]) =>
  value(label.replace("/", "-"), `${label} kV`, [label, ...more].flatMap((n) => (n.includes("/") ? [n, ...spelled(n, "kv")] : spelled(n, "kv"))));

/** A code printed on the cable or device, also written without its hyphens. */
const codes = (...rows: [label: string, ...more: string[]][]): FilterValue[] =>
  rows.map(([label, ...more]) => value(label.toLowerCase().replace(/[^a-z0-9.]+/g, "-"), label, [...new Set([label, label.replace(/[- ]/g, ""), ...more])]));

/** Small currents only with the unit attached: "Type 1 a" is no current. */
const amps = (...numbers: string[]) => numbers.map((n) => value(n, `${n} A`, [`${n}a`, `${n} amp`, `${n}amp`, `${n} ampere`, ...(Number(n) > 5 ? [`${n} a`] : [])]));

const kva = (n: string) => value(n, Number(n) >= 5000 ? `${Number(n) / 1000} MVA` : `${n} kVA`, [...spelled(n, "kva"), ...(Number(n) >= 1000 ? spelled(String(Number(n) / 1000), "mva") : [])]);

const grid = (n: string) => value(n, `${n} kV`, [...spelled(n, "kv"), `${Number(n) * 1000}v`, ...["0.4", "0.415", "0.433"].flatMap((low) => spelled(`${n}/${low}`, "kv"))]);

const inch = (n: string, label = n) => value(`${n.replace(/\W+/g, "-")}-in`, `${label} in`, [`${n} inch`, `${n}inch`, `${n}"`, `${n} in`]);

/** The certificate mark: two letters alone could be anything. */
const certified = (mark: string, ...more: string[]) => [...["certified", "certificate", "certification", "approved", "approval", "marked", "mark", "listed"].map((word) => `${mark} ${word}`), ...more];

const CLAD = ["copper clad aluminum", "copper clad aluminium", "copper clad steel", "copper covered steel", "copper covered aluminum"];
const COPPER_PARTS = ["tape", "tapes", "braid", "braided", "braiding", "wire braid", "wire braided", "screen", "screened", "wire screen", "shield", "shielded", "foil", "tape screen"].flatMap((part) => [`tinned copper ${part}`, `copper ${part}`]);

export const CABLES: CategoryFilterTree = {
  id: "cables-electrical",
  category: "Cables & Electrical",
  types: [
    type("cables", ["Wires & cables", "Fils et câbles", "الأسلاك والكابلات", "电线电缆"], {
      terms: ["cable", "cabling", "wire", "wiring", "conductor", "cord", "housewire", "fil", "conducteur", "cordon", "kabel", "kablo", "kabelwerk", "helukabel", "cablerie"],
      except: NOT_CABLES,
    }, CABLE_TYPES),
    type("accessories", ["Cable accessories & conduits", "Accessoires de câblage et conduits", "ملحقات الكابلات ومواسير التمديد", "电缆附件与导管"], {
      terms: ["cable accessories", "cable accessory", "cables and accessories", "cable and accessories", "cable & accessories", "cables & accessories", "cable management", "accessoires de cablage", "accessoires de cable", "accessoires pour cable"],
    }, ACCESSORIES),
    type("connectors", ["Connectors & terminals", "Connecteurs et bornes", "الموصلات والأطراف", "连接器与端子"], {
      terms: ["connector", "terminal", "connecteur", "connectique", "interconnect"],
      except: ["fiber connector", "fibre connector", "fiber optic connector", "fibre optic connector", "optical connector", "fast connector", "conduit connector", "piercing connector", "separable connector", "elbow connector", "air terminal", "terminal box", "cable terminal", "shrink terminal", "shrinkable terminal", "connecteurs a perforation", "connecteur a perforation", "connecteur optique", "connecteurs optiques"],
    }, CONNECTORS),
    type("low-voltage", ["Low-voltage switchgear & protection", "Appareillage basse tension et protection", "قواطع وحماية الجهد المنخفض", "低压开关与保护"], {
      terms: ["switchgear", "circuit breaker", "breaker", "disjoncteur", "low voltage equipment", "low voltage apparatus", "circuit protection", "appareillage basse tension", "appareillage electrique"],
      except: [...SWITCHGEAR_KV, ...VACUUM_BREAKERS],
    }, LOW_VOLTAGE),
    type("wiring-devices", ["Switches, sockets & plugs", "Interrupteurs, prises et fiches", "المفاتيح والمقابس والقوابس", "开关、插座与插头"], {
      terms: ["fmeg", "wiring accessories", "wiring device", "electrical accessories", "switches and sockets", "switches & sockets", "switch and socket", "switch & socket", "plugs and sockets", "plugs & sockets", "plug and socket", "plug & socket", "interrupteurs et prises", "prises et interrupteurs", "fiches et prises", "appareillage mural"],
      except: ["industrial plug and socket", "industrial plugs and sockets", "industrial plug & socket"],
    }, WIRING_DEVICES),
    type("lighting", ["Lighting", "Éclairage", "الإضاءة", "照明"], { terms: ["lighting", "led light", "luminaire", "lamp", "light fixture", "light fitting", "eclairage"], except: NOT_LIGHTS }, LIGHTING),
    type("transformers", ["Transformers", "Transformateurs", "المحولات", "变压器"], {
      terms: ["transformer", "transformateur", "trafo", "transfo"],
      except: ["transformer oil", "transformer bushing", "transformer core", "transformer tester", "for transformer", "for power transformer"],
    }, TRANSFORMERS),
    type("medium-voltage", ["Medium- & high-voltage equipment", "Équipement moyenne et haute tension", "معدات الجهد المتوسط والعالي", "中高压设备"], {
      terms: ["medium voltage equipment", "medium voltage apparatus", "medium voltage product", "medium voltage component", "mv equipment", "mv apparatus", "mv product", "high voltage equipment", "high voltage apparatus", "high voltage product", "hv equipment", "appareillage moyenne tension", "appareillage haute tension", "appareillage hta", "equipement moyenne tension", "equipements moyenne tension", "equipements haute tension"],
    }, MEDIUM_VOLTAGE),
    type("power-supply", ["Generators & power supplies", "Groupes électrogènes et alimentations", "المولدات ومصادر الطاقة", "发电机与电源"], {
      terms: ["power supply", "power supplies", "power generation", "alimentation electrique", ...GENERATORS],
      except: ["solar generator", "generator cable", "for generator"],
    }, POWER_SUPPLY),
    type("solar-storage", ["Solar, batteries & inverters", "Solaire, batteries et onduleurs", "الطاقة الشمسية والبطاريات والعاكسات", "光伏、电池与逆变器"], {
      terms: ["solar energy", "solar power", "solar product", "photovoltaic", "renewable energy", "energy storage", "energie solaire", "photovoltaique", "stockage d'energie", "stockage d’energie"],
      except: ["photovoltaic and energy storage cable", "solar and energy storage cable", "solar power cable", "solar energy cable", "photovoltaic cable", "photovoltaic wire", "photovoltaic connector", "energy storage cable", "cable photovoltaique", "cables photovoltaiques", "solar powered"],
    }, SOLAR_STORAGE),
    type("switches", ["Push buttons & control switches", "Boutons-poussoirs et commutateurs", "أزرار ومفاتيح التحكم", "按钮与控制开关"], { terms: ["control switch", "foot switch", "float switch", "proximity switch", "commutateur"] }, SWITCHES),
    WINDING,
    type("earthing", ["Grounding & lightning protection", "Mise à la terre et paratonnerres", "التأريض والحماية من الصواعق", "接地与防雷"], {
      terms: ["earthing", "grounding", "mise a la terre", "prise de terre", "earth mat", "earth pit"],
      except: ["with grounding", "with earthing", ...followed("grounding", "plug", "socket", "outlet", "switch"), ...followed("earthing", "switch", "contact")],
    }, EARTHING),
    type("fans", ["Fans", "Ventilateurs", "المراوح", "风扇"], { terms: ["fan", "ventilateur"], except: ["fan out", "fan coil"] }, FANS),
    type("materials", ["Cable-making materials", "Matières pour câblerie", "مواد صناعة الكابلات", "电缆原材料"], { terms: ["cable material", "cable raw material", "raw material for cable", "raw materials for cable", "matiere pour cable", "matieres pour cable"] }, MATERIALS),
    type("tools", ["Electrical tools & testers", "Outillage électrique et mesure", "أدوات كهربائية وأجهزة قياس", "电工工具与测试仪"], { terms: ["electrical tool", "electrician tool", "cable tool", "outillage electrique"] }, TOOLS),
    type("machinery", ["Cable & wire machinery", "Machines pour câbles et fils", "آلات الكابلات والأسلاك", "线缆设备"], {
      only: true,
      terms: [
        ...["cable", "wire", "stranding", "extrusion", "drawing", "stripping", "crimping", "cutting", "laying", "pulling", "blowing", "making", "manufacturing", "twisting", "bunching", "armoring", "armouring", "coiling", "taping", "braiding", "recycling", "harness", "terminal", "processing", "winding", "annealing"].map((word) => `${word} machine`),
        ...["cable", "wire"].flatMap((word) => [`${word} machinery`, `${word} equipment`, `${word} making equipment`, `${word} production line`, `${word} extrusion line`, `${word} extruder`, `${word} granulator`, `machine a ${word}`]),
        "extrusion line", "stranding line", "cable laying equipment", "cable pulling equipment", "cable pulling winch", "machine pour cable", "machines pour cable", "machine de fabrication", "machines de fabrication", "machine a cabler", "machine a denuder", "machine a sertir",
      ],
      except: ["welding wire machine"],
    }, MACHINES),
  ],
  attributes: [
    {
      id: "conductor",
      under: ["cables", "winding", "materials"],
      values: [
        value("copper", ["Copper conductor", "Conducteur cuivre", "موصل نحاسي", "铜导体"], ["copper", "cu", "cuivre", "ofc", "yjv", "yjv22", "yjv32", "n2xy", "n2xsy", "nyy", "nycy"], [...CLAD, ...COPPER_PARTS]),
        value("tinned-copper", ["Tinned copper conductor", "Conducteur cuivre étamé", "موصل نحاس مقصدر", "镀锡铜导体"], ["tinned copper", "tin plated copper", "cuivre etame"], COPPER_PARTS),
        value("aluminum", ["Aluminum conductor", "Conducteur aluminium", "موصل ألومنيوم", "铝导体"], [
          "aluminum", "aluminium", "alu", "al/xlpe", "al/pvc", "al/xlpe/pvc", "al conductor", "cu/al", "cu and al", "cu or al", "yjlv", "yjlv22", "nayy", "na2xy", "na2xsy", "aac", "acsr", "blv",
        ], [...CLAD, ...["foil", "tape", "alloy", "clad", "mylar", "wire armoured", "wire armored", "interlocked"].flatMap((word) => [`aluminum ${word}`, `aluminium ${word}`]), "alliage d'aluminium", "alliage d’aluminium"]),
        value("aluminum-alloy", ["Aluminum alloy conductor", "Conducteur en alliage d’aluminium", "موصل من سبيكة ألومنيوم", "铝合金导体"], ["aluminum alloy", "aluminium alloy", "alloy conductor", "aaac", "almelec", "acar", "aa8030", "aa 8030", "alliage d'aluminium", "alliage d’aluminium"]),
        value("cca", ["Copper-clad aluminum (CCA)", "Aluminium cuivré (CCA)", "ألومنيوم مكسو بالنحاس (CCA)", "铜包铝（CCA）"], ["cca", "copper clad aluminum", "copper clad aluminium", "copper covered aluminum"]),
        value("ccs", ["Copper-clad steel (CCS)", "Acier cuivré (CCS)", "فولاذ مكسو بالنحاس (CCS)", "铜包钢（CCS）"], ["ccs", "copper clad steel", "copper covered steel"]),
        value("acs", ["Aluminum-clad steel (ACS)", "Acier aluminé (ACS)", "فولاذ مكسو بالألومنيوم (ACS)", "铝包钢（ACS）"], ["acs", "aluminum clad steel", "aluminium clad steel"]),
      ],
    },
    { id: "cores", under: ["cables"], values: [...["1", "2", "3", "4", "5", "6", "7", "8", "10", "12", "16", "19", "24", "36", "48", "72", "96", "144"].map(cores), value("multi", ["Multi-core", "Multiconducteur", "متعدد القلوب", "多芯"], ["multicore", "multi core", "multi conductor", "multiconductor", "multiconducteur"])] },
    { id: "cross-section", under: ["cables", "connectors/lugs"], values: ["0.5", "0.75", "1", "1.5", "2.5", "4", "6", "10", "16", "25", "35", "50", "70", "95", "120", "150", "185", "240", "300", "400", "500", "630", "800"].map(section) },
    {
      id: "cable-voltage",
      under: ["cables", "accessories"],
      values: apart([
        value("300-500", "300/500 V", ["300/500v", "300/500 v", "300/500", "h05v-k", "h05v-u", "h05vv-f", "h05rn-f", "h05rr-f"]),
        value("450-750", "450/750 V", ["450/750v", "450/750 v", "450/750", "h07v-k", "h07v-u", "h07v-r", "h07rn-f"]),
        value("600", "600 V", ["600v", "600 v"]),
        value("0.6-1", "0.6/1 kV", ["0.6/1", "0.6/1kv", "0.6/1 kv", "0.6-1kv", "600/1000v", "600/1000 v", "1kv", "1 kv", "1000v", "1000 v", "u1000", "u 1000"], ["1000v dc", "1000 v dc", "dc 1000v"]),
        kilovolts("1.8/3", "3"), kilovolts("3.6/6", "6", "6.6", "7.2"), kilovolts("6/10", "10"), kilovolts("6.35/11", "11"), kilovolts("8.7/15", "8.7/10", "15"),
        kilovolts("12/20", "20", "24"), kilovolts("12.7/22", "22"), kilovolts("18/30", "30", "36"), kilovolts("19/33", "33"), kilovolts("26/35", "21/35", "35"),
        ...["66", "110", "132", "220", "400", "500"].map((n) => kilovolts(n)),
        value("1000-dc", "1000 V DC", ["1000vdc", "1000 vdc", "1000v dc", "1000 v dc", "dc1000v", "dc 1000v", "1kv dc"]),
        value("1500-dc", "1500 V DC", ["1500vdc", "1500 vdc", "1500v", "1500 v", "dc1500v", "1.5kv", "1.5 kv"]),
      ]),
    },
    {
      id: "insulation",
      under: ["cables"],
      values: [
        value("xlpe", ["XLPE insulation", "Isolation PRC (XLPE)", "عزل XLPE", "交联聚乙烯绝缘（XLPE）"], ["xlpe", "cross linked", "crosslinked", "yjv", "yjv22", "yjv32", "yjlv", "yjlv22", "n2xy", "n2xsy", "na2xy", "na2xsy", "r2v", "ro2v", "polyethylene reticule"]),
        value("pvc", ["PVC insulation", "Isolation PVC", "عزل PVC", "PVC 绝缘"], ["pvc", "nyy", "nayy", "thhn", "thwn", "h05v-k", "h05v-u", "h07v-k", "h07v-u", "h07v-r", "h05vv-f"], [
          ...followed("pvc", "sheath", "sheathed", "jacket", "jacketed", "outer sheath", "outer jacket", "outer", "tape"), ...["swa", "sta", "xlpe", "epr", "lszh"].map((layer) => `${layer}/pvc`), "gaine pvc",
        ]),
        value("epr", ["EPR insulation", "Isolation EPR", "عزل EPR", "乙丙橡胶绝缘（EPR）"], ["epr", "hepr", "ethylene propylene"]),
        value("pe", ["PE insulation", "Isolation PE", "عزل PE", "PE 绝缘"], ["pe insulated", "pe insulation", "polyethylene insulated", "foam pe", "foamed pe", "hdpe insulation", "hdpe insulated"], ["linked polyethylene insulated"]),
        value("rubber", ["Rubber insulation", "Isolation caoutchouc", "عزل مطاطي", "橡胶绝缘"], ["rubber", "caoutchouc", "h07rn-f", "h05rn-f", "h05rr-f", "soow", "sjoow", "neoprene"], ["silicone rubber", "ethylene propylene rubber", "rubber sheath", "rubber sheathed", "rubber jacket"]),
        value("silicone", ["Silicone insulation", "Isolation silicone", "عزل سيليكون", "硅胶绝缘"], ["silicone", "silicon rubber"]),
        value("ptfe", ["PTFE, FEP or ETFE insulation", "Isolation PTFE, FEP ou ETFE", "عزل PTFE أو FEP أو ETFE", "PTFE、FEP 或 ETFE 绝缘"], ["ptfe", "teflon", "fep", "etfe", "pfa", "fluoropolymer"]),
        value("mineral", ["Mineral insulation", "Isolant minéral", "عزل معدني", "矿物绝缘"], ["mineral insulated", "micc", "isolant mineral"]),
      ],
    },
    {
      id: "sheath",
      under: ["cables"],
      values: [
        value("pvc", ["PVC sheath", "Gaine PVC", "غلاف PVC", "PVC 护套"], [...followed("pvc", "sheath", "sheathed", "jacket", "jacketed", "outer sheath", "outer jacket"), ...["swa", "sta", "xlpe", "pvc", "epr"].map((layer) => `${layer}/pvc`), "gaine pvc", "n2xy", "nyy", "nayy", "na2xy", "yjv", "yjv22", "yjv32", "yjlv", "h05vv-f", "r2v"]),
        value("pe", ["PE sheath", "Gaine PE", "غلاف PE", "PE 护套"], [...["pe", "hdpe", "mdpe", "ldpe", "polyethylene"].flatMap((made) => followed(made, "sheath", "sheathed", "jacket", "jacketed", "outer sheath")), "gaine pe", "gyta", "gyts", "gyxtw"]),
        value("lszh", ["LSZH sheath", "Gaine sans halogène (LSZH)", "غلاف LSZH", "低烟无卤护套（LSZH）"], [...["lszh", "lsoh", "ls0h", "lsf"].flatMap((made) => [...followed(made, "sheath", "sheathed", "jacket", "jacketed", "outer sheath", "outer jacket"), ...["swa", "sta", "xlpe", "pvc"].map((layer) => `${layer}/${made}`)]), "gaine lszh"]),
        value("pur", ["PUR (polyurethane) sheath", "Gaine PUR (polyuréthane)", "غلاف PUR (بولي يوريثان)", "PUR（聚氨酯）护套"], ["pur", "polyurethane", "tpu"]),
        value("rubber", ["Rubber sheath", "Gaine caoutchouc", "غلاف مطاطي", "橡胶护套"], ["rubber sheath", "rubber sheathed", "rubber jacket", "neoprene sheath", "gaine caoutchouc", "h07rn-f", "h05rn-f", "h05rr-f", "soow", "sjoow", "cpe sheath"]),
        value("tpe", ["TPE sheath", "Gaine TPE", "غلاف TPE", "TPE 护套"], ["tpe"]),
        value("nylon", ["Nylon sheath", "Gaine nylon", "غلاف نايلون", "尼龙护套"], [...followed("nylon", "sheath", "sheathed", "jacket", "jacketed", "coated"), "thhn", "thwn", "thwn-2"]),
      ],
    },
    {
      id: "armor",
      under: ["cables", "accessories/glands", "accessories/joints"],
      values: [
        value("armored", ["Armored", "Armé", "مسلّح", "铠装"], ["armored", "armoured", "armor", "armour", "arme", "armee", "armes", "swa", "yjv22", "yjv32", "yjlv22", "vv22", "kvv22", "gyta53", "gyta33"], ["non armored", "non armoured", "non armour", "un armoured", "non arme"]),
        value("swa", ["Steel wire armor (SWA)", "Armure fils d’acier (SWA)", "تسليح بأسلاك فولاذية (SWA)", "钢丝铠装（SWA）"], ["swa", "steel wire armored", "steel wire armoured", "steel wire armour", "steel wire armor", "yjv32"]),
        value("sta", ["Steel tape armor (STA)", "Armure feuillard d’acier (STA)", "تسليح بشريط فولاذي (STA)", "钢带铠装（STA）"], ["steel tape armored", "steel tape armoured", "steel tape armour", "steel tape armor", "xlpe/sta", "pvc/sta", "sta/pvc", "sta/lszh", "sta armoured", "dsta", "double steel tape", "yjv22", "yjlv22", "vv22", "kvv22", "feuillard d'acier", "feuillard d’acier"]),
        value("unarmored", ["Unarmored", "Non armé", "غير مسلّح", "非铠装"], ["unarmored", "unarmoured", "non armored", "non armoured", "un armoured", "non arme", "non armes"]),
      ],
    },
    {
      id: "fire",
      under: ["cables", "accessories"],
      values: [
        value("resistant", ["Fire-resistant", "Résistant au feu", "مقاوم للحريق", "耐火"], ["fire resistant", "fire resistance", "fire survival", "fire performance", "fire protective", "fire rated", "fireproof", "fire proof", "cr1", "cr1-c1", "resistant au feu", "resistants au feu", "iec 60331"]),
        value("retardant", ["Flame-retardant", "Ignifugé", "مثبط للهب", "阻燃"], ["flame retardant", "flame resistant", "fire retardant", "frls", "fr-ls", "fr-lsh", "fr", "zr", "ignifuge", "ignifugee", "iec 60332"]),
        value("lszh", ["Low smoke, halogen-free (LSZH)", "Sans halogène (LSZH)", "منخفض الدخان وخالٍ من الهالوجين (LSZH)", "低烟无卤（LSZH）"], ["lszh", "lsoh", "ls0h", "lsf", "lsnh", "zhfr", "hffr", "zero halogen", "halogen free", "low smoke", "wdz", "sans halogene"]),
      ],
    },
    {
      id: "shield",
      under: ["cables"],
      values: [
        value("shielded", ["Shielded", "Blindé", "مدرّع ضد التشويش", "屏蔽"], ["shielded", "screened", "shield", "screen", "blinde", "blindes", "ecran", "ftp", "stp", "sftp", "s/ftp", "f/utp", "sf/utp", "u/ftp", "kvvp", "rvvp", "liycy", "nycy", "copper tape"], ["un shielded", "non shielded", "un screened", "non blinde", "touch screen"]),
        value("unshielded", ["Unshielded", "Non blindé", "غير مدرّع", "非屏蔽"], ["unshielded", "unscreened", "un shielded", "non shielded", "utp", "u/utp", "non blinde"], ["f/utp", "sf/utp"]),
      ],
    },
    {
      id: "cable-build",
      under: ["cables"],
      values: [
        value("flexible", ["Flexible", "Souple", "مرن", "柔软"], ["flexible", "souple", "flex", "h05v-k", "h07v-k", "h05vv-f", "h07rn-f", "h05rn-f", "rvv", "bvr"], ["flexible conduit"]),
        value("solid", ["Solid conductor", "Âme massive", "موصل مصمت", "单股实芯"], ["solid", "single strand", "ame massive", "h05v-u", "h07v-u"], ["solid state"]),
        value("stranded", ["Stranded conductor", "Âme câblée", "موصل مجدول", "绞线导体"], ["stranded", "multi strand", "multistrand", "7 strand", "ame cablee", "h07v-r"]),
        value("twisted-pair", ["Twisted pair", "Paires torsadées", "أزواج مجدولة", "双绞线"], ["twisted pair", "twisted pairs", "utp", "ftp", "stp", "sftp", "s/ftp", "paire torsadee", "paires torsadees"]),
        value("flat", ["Flat cable", "Câble plat", "كابل مسطح", "扁平电缆"], ["flat", "plat", "meplat", "ribbon"]),
        value("spiral", ["Spiral (coiled)", "Spiralé", "حلزوني", "螺旋线"], ["spiral cable", "spiral cord", "coiled cable", "coiled cord", "coil cord", "retractable", "spirale"]),
      ],
    },
    {
      id: "cable-code",
      under: ["cables"],
      values: [
        // "BV" alone is also a Dutch company form.
        value("bv", "BV", ["bv wire", "bv cable", "bv/rv", "bv/bvr"]),
        ...codes(
          ["H05V-K"], ["H07V-K"], ["H05V-U"], ["H07V-U"], ["H07V-R"], ["H05VV-F"], ["H07RN-F"], ["H05RN-F"], ["U-1000 R2V", "u1000 r2v", "r2v", "ro2v"], ["NYM"], ["NYY"], ["NYCY"], ["NAYY"], ["N2XY"], ["N2XSY"], ["NA2XSY"],
          ["THHN"], ["THWN-2", "thwn"], ["XHHW-2", "xhhw"], ["NM-B", "romex"], ["SOOW"], ["SJOOW"], ["MV-105"], ["UL1007", "ul 1007"], ["UL1015", "ul 1015"], ["UL2464", "ul 2464"], ["UL3239", "ul 3239"],
          ["BVR"], ["RVV"], ["RVVP"], ["YJV"], ["YJLV"], ["YJV22"], ["YJV32"], ["KVV"], ["KVVP"], ["YSLY"], ["LiYCY"], ["PV1-F"], ["H1Z2Z2-K"], ["H01N2-D"], ["NFA2X"], ["JKLYJ"],
        ),
      ],
    },
    { id: "network-category", under: ["cables", "connectors/data"], values: ["5e", "6", "6a", "7", "8"].map((n) => value(`cat${n}`, `Cat${n}`, network(n))) },
    {
      id: "fiber-type",
      under: ["cables/fiber"],
      values: [
        value("single-mode", ["Single-mode fiber", "Fibre monomode", "ألياف أحادية النمط", "单模光纤"], ["single mode", "singlemode", "monomode", "os2", "g652", "g.652", "g652d", "g.652d", "g657a1", "g.657a1", "g657a2", "g.657a2", "g657a", "g.657a", "g657", "g.657"]),
        value("multimode", ["Multimode fiber", "Fibre multimode", "ألياف متعددة الأنماط", "多模光纤"], ["multimode", "multi mode", "om1", "om2", "om3", "om4", "om5"]),
        ...codes(["G.652D", "g652d"], ["G.657A1", "g657a1"], ["G.657A2", "g657a2"], ["OM3"], ["OM4"]),
      ],
    },
    { id: "fiber-connector", under: ["cables/fiber"], values: [...coded(["# connector", "Connecteur #", "موصل #", "# 接头"], "SC", "LC", "FC", "ST", "MPO"), ...coded(["# polish", "Polissage #", "صقل #", "# 端面"], "APC", "UPC")] },
    { id: "fiber-code", under: ["cables/fiber"], values: coded("#", "ADSS", "OPGW", "GYTA", "GYTS", "GYTA53", "GYXTW", "GJXFH", "GJYXCH", "GJYXFCH") },
    { id: "coax-type", under: ["cables/coaxial"], values: codes(...["6", "11", "58", "59", "174", "213", "214", "316"].map((n): [string, string] => [`RG${n}`, `rg ${n}`]), ["LMR-240"], ["LMR-400"]) },
    { id: "impedance", under: ["cables/coaxial", "connectors/data"], values: ["50", "75"].map((n) => value(n, `${n} Ω`, spelled(n, "ohm", "Ω"))) },
    { id: "awg", under: ["cables", "winding", "connectors", "accessories/sleeves"], values: ["4/0", "3/0", "2/0", "1/0", "2", "4", "6", "8", "10", "12", "14", "16", "18", "20", "22", "23", "24", "26", "28", "30"].map((n) => value(n.replace("/", "-"), `${n} AWG`, [...spelled(n, "awg"), `awg${n}`, `awg ${n}`])) },
    { id: "wire-shape", under: ["winding"], values: [...shapes("round", "rectangular"), value("flat", ["Flat wire", "Fil méplat", "سلك مسطح", "扁线"], ["flat", "meplat"])] },
    { id: "thermal-class", under: ["winding"], values: ["130", "155", "180", "200", "220"].map((n) => value(n, [`Class ${n} °C`, `Classe ${n} °C`, `فئة ${n} °م`, `${n} 级`], [`class ${n}`, `classe ${n}`, `${n} class`, `${n}c`, `${n} c`, `${n}℃`, `${n}°c`])) },
    {
      id: "current",
      under: ["low-voltage", "medium-voltage", "connectors", "wiring-devices", "switches", "cables/cords", "cables/special/ev", "power-supply", "solar-storage/controllers"],
      values: amps("1", "2", "3", "5", "6", "9", "10", "12", "13", "15", "16", "18", "20", "25", "30", "32", "35", "38", "40", "50", "60", "63", "65", "70", "80", "95", "100", "125", "150", "160", "175", "200", "225", "250", "300", "315", "350", "400", "500", "600", "630", "800", "1000", "1200", "1250", "1600", "2000", "2500", "3000", "3150", "3200", "4000", "5000", "6300"),
    },
    {
      id: "poles",
      under: ["low-voltage"],
      values: [
        value("1p", ["1 pole (1P)", "1 pôle (1P)", "قطب واحد (1P)", "1 极（1P）"], ["1p", "1 pole", "single pole", "unipolaire"], ["1p+n", "1p + n", "1 pole + n"]),
        value("1p-n", ["1 pole + neutral (1P+N)", "1 pôle + neutre (1P+N)", "قطب ومحايد (1P+N)", "1 极 + 中性线（1P+N）"], ["1p+n", "1p + n", "1p n", "dpn"]),
        value("2p", ["2 poles (2P)", "2 pôles (2P)", "قطبان (2P)", "2 极（2P）"], ["2p", "2 pole", "double pole", "two pole", "bipolaire"]),
        value("3p", ["3 poles (3P)", "3 pôles (3P)", "3 أقطاب (3P)", "3 极（3P）"], ["3p", "3 pole", "three pole", "triple pole", "tripolaire"], ["3p+n", "3p + n"]),
        value("3p-n", ["3 poles + neutral (3P+N)", "3 pôles + neutre (3P+N)", "3 أقطاب ومحايد (3P+N)", "3 极 + 中性线（3P+N）"], ["3p+n", "3p + n", "3p n"]),
        value("4p", ["4 poles (4P)", "4 pôles (4P)", "4 أقطاب (4P)", "4 极（4P）"], ["4p", "4 pole", "four pole", "tetrapolaire"]),
      ],
    },
    {
      id: "breaking-capacity",
      under: ["low-voltage/mcb", "low-voltage/mccb", "low-voltage/acb", "low-voltage/rcd", "low-voltage/fuses", "medium-voltage/switchgear", "medium-voltage/breakers", "medium-voltage/ring-main-units"],
      values: figures(["# kA breaking capacity", "Pouvoir de coupure # kA", "سعة قطع # ك.أ", "分断能力 # kA"], ["ka"], "3", "4.5", "6", "10", "15", "16", "18", "20", "25", "31.5", "35", "36", "40", "50", "65", "80", "85", "100", "120"),
    },
    { id: "curve", under: ["low-voltage/mcb", "low-voltage/rcd"], values: ["B", "C", "D"].map((c) => value(c.toLowerCase(), [`Curve ${c}`, `Courbe ${c}`, `منحنى ${c}`, `${c} 型脱扣曲线`], [`${c} curve`, `curve ${c}`, `courbe ${c}`, `${c} type`, `type ${c} mcb`])) },
    { id: "leakage", under: ["low-voltage/rcd"], values: figures(["# mA sensitivity", "Sensibilité # mA", "حساسية # مللي أمبير", "灵敏度 # mA"], ["ma"], "10", "30", "100", "300", "500") },
    { id: "rcd-class", under: ["low-voltage/rcd"], values: ["A", "AC", "B", "F"].map((c) => value(c.toLowerCase(), [`RCD type ${c}`, `Différentiel type ${c}`, `نوع التسرب ${c}`, `${c} 型漏电保护`], [`type ${c}`, `${c} type`])) },
    {
      id: "spd-type",
      under: ["low-voltage/spd"],
      values: [
        value("1", ["SPD type 1", "Parafoudre type 1", "حماية من النوع 1", "1 级浪涌保护"], ["type 1", "class i", "t1"], ["type 1+2", "type 1 2", "type 1/2"]),
        value("1-2", ["SPD type 1+2", "Parafoudre type 1+2", "حماية من النوع 1+2", "1+2 级浪涌保护"], ["type 1+2", "type 1 2", "type 1/2", "t1+t2", "t1/t2", "class i+ii"]),
        value("2", ["SPD type 2", "Parafoudre type 2", "حماية من النوع 2", "2 级浪涌保护"], ["type 2", "class ii", "t2"]),
        value("3", ["SPD type 3", "Parafoudre type 3", "حماية من النوع 3", "3 级浪涌保护"], ["type 3", "class iii", "t3"]),
      ],
    },
    {
      id: "voltage",
      under: ["low-voltage", "transformers", "power-supply", "solar-storage", "wiring-devices", "switches", "lighting", "fans", "tools", "machinery"],
      values: [
        volts("5", "5"), volts("12", "12", "12.8"), volts("24", "24", "25.6"), volts("36", "36"), volts("48", "48", "51.2"), volts("110–120", "110", "115", "120"), volts("220–240", "220", "230", "240"), volts("380–415", "380", "400", "415"), volts("440–480", "440", "460", "480"),
        volts("690", "690"), volts("1000", "1000"), volts("1500", "1500"),
      ],
    },
    { id: "network-voltage", under: ["medium-voltage", "transformers"], values: ["6", "6.6", "10", "11", "12", "15", "17.5", "20", "22", "24", "30", "33", "35", "36", "40.5", "60", "66", "110", "132", "220", "225", "400"].map(grid) },
    { id: "phase", under: ["transformers", "power-supply", "solar-storage", "low-voltage", "medium-voltage", "machinery"], values: PHASES },
    { id: "frequency", under: ["transformers", "power-supply", "solar-storage", "low-voltage", "medium-voltage", "fans"], values: ["50", "60"].map((n) => value(n, `${n} Hz`, [...spelled(n, "hz"), "50/60hz", "50/60 hz", "50hz/60hz"])) },
    { id: "kva", under: ["transformers", "power-supply", "solar-storage"], values: ["1", "2", "3", "5", "6", "10", "15", "16", "20", "25", "30", "40", "45", "50", "60", "63", "75", "80", "100", "125", "150", "160", "200", "250", "300", "315", "350", "400", "500", "600", "630", "750", "800", "900", "1000", "1200", "1250", "1500", "1600", "2000", "2500", "3150", "5000", "6300", "10000", "16000", "20000", "25000", "31500", "40000", "63000"].map(kva) },
    { id: "power", under: ["power-supply", "solar-storage", "low-voltage/motor-control", "machinery"], values: POWER_CLASSES },
    { id: "wattage", under: ["lighting", "solar-storage/panels", "power-supply/adapters", "power-supply/switching", "fans"], values: figures("# W", ["w", "watt"], "5", "7", "9", "10", "12", "15", "18", "20", "24", "30", "36", "40", "50", "60", "65", "80", "100", "120", "150", "200", "240", "300", "350", "400", "450", "500", "550", "580", "600", "700", "1000") },
    {
      id: "insulating-medium",
      under: ["medium-voltage"],
      values: [
        value("air", ["Air-insulated (AIS)", "Isolation dans l’air (AIS)", "معزول بالهواء (AIS)", "空气绝缘（AIS）"], ["air insulated", "ais", "metal clad", "isolation air"]),
        value("sf6", ["SF6 gas-insulated (GIS)", "Isolation gaz SF6 (GIS)", "معزول بغاز SF6 (GIS)", "SF6 气体绝缘（GIS）"], ["sf6", "gas insulated", "gis"], ["sf6 free"]),
        value("solid", ["Solid-insulated", "Isolation solide", "معزول بعازل صلب", "固体绝缘"], ["solid insulated", "solid insulation"]),
        value("vacuum", ["Vacuum breaking", "Coupure dans le vide", "قطع مفرّغ", "真空灭弧"], ["vacuum", "a vide", "vcb"]),
      ],
    },
    { id: "switchgear-model", under: ["low-voltage", "medium-voltage"], values: codes(["KYN28", "kyn28a"], ["HXGN"], ["XGN"], ["GGD"], ["GCS"], ["GCK"], ["MNS"], ["RM6"], ["SM6"], ["VS1"], ["VD4"], ["ZN63", "zn63a"], ["ZN85"], ["ZW32"]) },
    { id: "transformer-series", under: ["transformers"], values: coded("#", "S9", "S11", "S13", "S20", "SCB10", "SCB11", "SCB13", "SCB14") },
    {
      id: "transformer-build",
      under: ["transformers"],
      values: [
        value("pole-mounted", ["Pole-mounted", "Sur poteau", "مثبت على عمود", "柱上式"], ["pole mounted", "pole mount", "pole type", "sur poteau", "haut de poteau"]),
        value("pad-mounted", ["Pad-mounted", "Sur socle", "مثبت على قاعدة", "美式箱变"], ["pad mounted", "pad mount"]),
        value("step-up", ["Step-up", "Élévateur", "رافع للجهد", "升压"], ["step up", "elevateur"]),
        value("step-down", ["Step-down", "Abaisseur", "خافض للجهد", "降压"], ["step down", "abaisseur"]),
        value("cast-resin", ["Cast resin", "Enrobé de résine", "مصبوب بالراتنج", "环氧浇注"], ["cast resin", "epoxy resin", "enrobe", "enrobes"]),
        value("toroidal", ["Toroidal", "Torique", "حلقي", "环形"], ["toroidal", "toroid", "torique"]),
        value("low-loss", ["Low-loss (amorphous core)", "Faibles pertes (amorphe)", "منخفض الفقد (قلب غير متبلور)", "低损耗（非晶合金）"], ["low loss", "low losses", "amorphous", "amorphe", "faibles pertes"]),
      ],
    },
    {
      id: "winding-material",
      under: ["transformers", "power-supply"],
      values: [
        value("copper", ["Copper winding", "Enroulement cuivre", "لفائف نحاس", "铜绕组"], ["copper winding", "copper wound", "copper coil", "copper wire", "all copper", "100% copper", "enroulement cuivre"]),
        value("aluminum", ["Aluminum winding", "Enroulement aluminium", "لفائف ألومنيوم", "铝绕组"], ["aluminum winding", "aluminium winding", "aluminum wound", "enroulement aluminium"]),
      ],
    },
    {
      id: "generator-build",
      under: ["power-supply"],
      values: [
        value("silent", ["Silent (soundproof)", "Insonorisé", "صامت", "静音型"], ["silent", "soundproof", "sound proof", "super silent", "insonorise", "insonorises"]),
        value("open", ["Open frame", "Châssis ouvert", "إطار مفتوح", "开架式"], ["open frame", "open type", "chassis ouvert"]),
        value("portable", ["Portable", "Portable", "محمول", "便携式"], ["portable"]),
        value("trailer", ["On trailer", "Sur remorque", "على مقطورة", "拖车式"], ["trailer", "mobile generator", "sur remorque"]),
        value("water-cooled", ["Water-cooled", "Refroidi par eau", "تبريد بالماء", "水冷"], ["water cooled", "refroidi par eau"]),
        value("air-cooled", ["Air-cooled", "Refroidi par air", "تبريد بالهواء", "风冷"], ["air cooled", "refroidi par air"]),
        value("ats", ["With automatic transfer (ATS)", "Avec inverseur automatique (ATS)", "مع تحويل تلقائي (ATS)", "带自动切换（ATS）"], ["with ats", "and ats", "ats", "avec ats"]),
        value("cummins", ["Cummins engine", "Moteur Cummins", "محرك Cummins", "康明斯发动机"], ["cummins"]),
        value("perkins", ["Perkins engine", "Moteur Perkins", "محرك Perkins", "珀金斯发动机"], ["perkins"]),
        value("weichai", ["Weichai engine", "Moteur Weichai", "محرك Weichai", "潍柴发动机"], ["weichai"]),
        value("volvo", ["Volvo engine", "Moteur Volvo", "محرك Volvo", "沃尔沃发动机"], ["volvo"]),
      ],
    },
    {
      id: "inverter-type",
      under: ["solar-storage"],
      values: [
        value("off-grid", ["Off-grid", "Site isolé (off-grid)", "خارج الشبكة", "离网"], ["off grid", "site isole"]),
        value("on-grid", ["On-grid", "Raccordé au réseau", "متصل بالشبكة", "并网"], ["on grid", "grid tie", "grid tied", "grid connected", "raccorde au reseau"]),
        value("hybrid", ["Hybrid", "Hybride", "هجين", "混合型"], ["hybrid", "hybride"]),
        value("pure-sine", ["Pure sine wave", "Pur sinus", "موجة جيبية نقية", "纯正弦波"], ["pure sine", "pur sinus"]),
        value("modified-sine", ["Modified sine wave", "Sinus modifié", "موجة جيبية معدلة", "修正弦波"], ["modified sine", "modified wave", "sinus modifie"]),
        value("mppt", ["MPPT", "MPPT", "MPPT", "MPPT"], ["mppt"]),
        value("micro", ["Microinverter", "Micro-onduleur", "عاكس دقيق", "微型逆变器"], ["micro inverter", "microinverter", "micro onduleur"]),
      ],
    },
    {
      id: "battery-type",
      under: ["solar-storage", "power-supply/ups"],
      values: [
        value("lifepo4", ["LiFePO4 (lithium iron phosphate)", "LiFePO4 (lithium fer phosphate)", "LiFePO4 (فوسفات الحديد والليثيوم)", "磷酸铁锂（LiFePO4）"], ["lifepo4", "lifepo", "lithium iron phosphate", "lfp", "lithium fer phosphate"]),
        value("lithium-ion", ["Lithium-ion", "Lithium-ion", "ليثيوم أيون", "锂离子"], ["lithium ion", "li ion", "18650", "21700", "lithium battery", "lithium batteries", "batterie lithium", "batteries lithium"]),
        value("lead-acid", ["Lead-acid", "Plomb", "رصاص حمضي", "铅酸"], ["lead acid", "vrla", "sla", "opzv", "opzs", "au plomb"]),
        value("agm", ["AGM", "AGM", "AGM", "AGM"], ["agm"]),
        value("gel", ["Gel", "Gel", "جل", "胶体"], ["gel"]),
        value("nimh", ["Ni-MH", "Ni-MH", "Ni-MH", "镍氢"], ["ni mh", "nimh", "nickel metal hydride"]),
        value("alkaline", ["Alkaline", "Alcaline", "قلوية", "碱性"], ["alkaline", "alcaline"]),
      ],
    },
    { id: "battery-capacity", under: ["solar-storage"], values: figures("# Ah", ["ah"], "7", "9", "12", "18", "20", "24", "30", "40", "50", "60", "75", "80", "100", "120", "150", "200", "250", "280", "300", "314", "400", "600", "1000") },
    { id: "battery-energy", under: ["solar-storage"], values: [["1"], ["2.5"], ["5", "5.12"], ["10", "10.24"], ["15"], ["16"], ["20"], ["30"], ["50"], ["100"], ["200"], ["215"], ["1000"]].map(([n, ...more]) => value(n!, `${n} kWh`, [n!, ...more].flatMap((size) => spelled(size, "kwh")))) },
    {
      id: "cell-type",
      under: ["solar-storage/panels"],
      values: [
        value("mono", ["Monocrystalline", "Monocristallin", "أحادي التبلور", "单晶"], ["monocrystalline", "mono crystalline", "monocristallin", "mono", "mono perc"], ["mono pole"]),
        value("poly", ["Polycrystalline", "Polycristallin", "متعدد التبلور", "多晶"], ["polycrystalline", "poly crystalline", "polycristallin", "poly"]),
        value("n-type", ["N-type (TOPCon)", "Type N (TOPCon)", "نوع N (TOPCon)", "N 型（TOPCon）"], ["n type", "topcon", "hjt"]),
        value("half-cell", ["Half-cell", "Demi-cellules", "نصف خلية", "半片"], ["half cell", "half cut", "demi cellule"]),
        value("bifacial", ["Bifacial", "Bifacial", "ثنائي الوجه", "双面"], ["bifacial", "double glass", "dual glass"]),
        value("flexible", ["Flexible panel", "Panneau souple", "لوح مرن", "柔性组件"], ["flexible"]),
        value("foldable", ["Foldable panel", "Panneau pliable", "لوح قابل للطي", "折叠组件"], ["foldable", "folding", "pliable"]),
      ],
    },
    {
      id: "light-color",
      under: ["lighting"],
      values: [
        value("warm-white", ["Warm white", "Blanc chaud", "أبيض دافئ", "暖白光"], ["warm white", "blanc chaud", "3000k", "2700k"]),
        value("cool-white", ["Cool white", "Blanc froid", "أبيض بارد", "冷白光"], ["cool white", "cold white", "daylight", "blanc froid", "6000k", "6500k"]),
        value("rgb", ["RGB (multicolor)", "RGB (multicolore)", "RGB (متعدد الألوان)", "RGB 彩光"], ["rgb", "rgbw", "rgbww", "rgbcw", "multicolor", "multicolore"]),
      ],
    },
    {
      id: "light-feature",
      under: ["lighting", "power-supply/switching"],
      values: [
        value("dimmable", ["Dimmable", "Dimmable", "قابل للتعتيم", "可调光"], ["dimmable", "dimming"]),
        value("sensor", ["Motion sensor", "Détecteur de mouvement", "حساس حركة", "人体感应"], ["sensor", "motion", "detecteur"]),
        value("smart", ["Smart (app, Wi-Fi)", "Connecté (appli, Wi-Fi)", "ذكي (تطبيق، واي فاي)", "智能（APP、Wi-Fi）"], ["smart", "wifi", "wi-fi", "tuya", "zigbee", "app control", "connecte", "connectee"]),
        value("remote", ["Remote control", "Télécommande", "تحكم عن بعد", "遥控"], ["remote control", "telecommande"]),
        value("rechargeable", ["Rechargeable", "Rechargeable", "قابل لإعادة الشحن", "可充电"], ["rechargeable"]),
        value("dmx", ["DMX control", "Commande DMX", "تحكم DMX", "DMX 控制"], ["dmx", "dmx512"]),
      ],
    },
    { id: "lamp-base", under: ["lighting"], values: [...coded(["# base", "Culot #", "قاعدة #", "# 灯头"], "E27", "E14", "GU10", "B22", "G9", "MR16"), ...coded(["# tube", "Tube #", "أنبوب #", "# 灯管"], "T8", "T5")] },
    { id: "protection", values: ipRatings("IP20", "IP40", "IP44", "IP54", "IP55", "IP65", "IP66", "IP67", "IP68") },
    {
      id: "material",
      under: ["accessories", "connectors", "earthing", "wiring-devices", "lighting", "switches", "low-voltage/enclosures", "low-voltage/boards", "low-voltage/busway", "medium-voltage/insulators", "medium-voltage/arresters", "medium-voltage/line-switches"],
      values: [
        ...materials("copper", "brass", "aluminum", "stainless", "galvanized", "steel", "nylon", "pvc", "hdpe", "pe", "pp", "pc", "pet", "ptfe", "plastic", "rubber", "silicone", "epdm", "fiberglass", "ceramic", "glass", "zinc"),
        value("porcelain", ["Porcelain", "Porcelaine", "بورسلين", "瓷"], ["porcelain", "porcelaine"]),
        value("composite", ["Composite (polymer)", "Composite (polymère)", "مركّب (بوليمر)", "复合材料"], ["composite", "polymer", "polymeric", "polymere"]),
        value("polyimide", ["Polyimide (Kapton)", "Polyimide (Kapton)", "بولي إيميد (كابتون)", "聚酰亚胺（Kapton）"], ["polyimide", "kapton"]),
      ],
    },
    {
      id: "finish",
      under: ["accessories", "connectors", "earthing", "low-voltage/enclosures", "low-voltage/boards", "low-voltage/busway"],
      values: [
        value("tinned", ["Tin-plated", "Étamé", "مطلي بالقصدير", "镀锡"], ["tinned", "tin plated", "etame", "etamee"]),
        value("hot-dip", ["Hot-dip galvanized (HDG)", "Galvanisé à chaud", "مجلفن بالغمس الساخن", "热浸镀锌"], ["hot dip", "hot dipped", "hdg", "galvanise a chaud", "galvanises a chaud"]),
        ...finishes("plated", "powder-coated", "painted"),
      ],
    },
    { id: "thread", under: ["accessories/glands", "accessories/conduit", "connectors/circular"], values: [...coded(["# thread", "Filetage #", "سن #", "# 螺纹"], "M12", "M16", "M20", "M25", "M32", "M40", "M50", "M63", "PG7", "PG9", "PG11", "PG13.5", "PG16", "PG21", "PG29", "PG36", "PG42", "PG48", "NPT")] },
    { id: "tie-length", under: ["accessories/ties"], values: ["100", "150", "200", "250", "300", "350", "370", "400", "450", "500", "550", "600", "750", "1000"].map((n) => value(n, [`${n} mm long`, `Longueur ${n} mm`, `طول ${n} مم`, `长 ${n} 毫米`], [...spelled(n, "mm"), `x ${n}`])) },
    { id: "tie-width", under: ["accessories/ties"], values: ["2.5", "3.6", "4.6", "4.8", "7.6", "7.9", "9", "10", "12"].map((n) => value(n, [`${n} mm wide`, `Largeur ${n} mm`, `عرض ${n} مم`, `宽 ${n} 毫米`], [...spelled(n, "mm"), `${n} x`])) },
    { id: "width", under: ["accessories/trays", "accessories/trunking", "accessories/tapes"], values: ["19", "25", "50", "60", "75", "100", "150", "200", "300", "400", "450", "500", "600", "750", "800", "900"].map((n) => value(n, [`${n} mm wide`, `Largeur ${n} mm`, `عرض ${n} مم`, `宽 ${n} 毫米`], [...spelled(n, "mm"), `${n} x`], [...spelled(n, "mm").map((size) => `x ${size}`), `x ${n} x`])) },
    {
      id: "diameter",
      under: ["accessories/conduit", "accessories/sleeves"],
      values: [
        ...["10", "12", "16", "20", "25", "32", "40", "50", "63", "110"].map((n) => value(n, [`Ø ${n} mm`, `Ø ${n} mm`, `قطر ${n} مم`, `直径 ${n} 毫米`], [...spelled(n, "mm"), `od ${n}`, `od${n}`])),
        ...apart([inch("1/2"), inch("3/4"), inch("1"), inch("1 1/4"), inch("1 1/2"), inch("2"), inch("2 1/2"), inch("3"), inch("4")]),
      ],
    },
    { id: "shrink-ratio", under: ["accessories/sleeves"], values: ["2", "3", "4"].map((n) => value(`${n}-1`, [`${n}:1 shrink ratio`, `Rapport de rétreint ${n}:1`, `نسبة انكماش ${n}:1`, `收缩比 ${n}:1`], [`${n}:1`])) },
    { id: "pins", under: ["connectors"], values: ["2", "3", "4", "5", "6", "8", "10", "12", "16", "20", "24", "30", "40", "50"].map((n) => value(n, [`${n} pins`, `${n} broches`, `عدد الأطراف: ${n}`, `${n} 针`], [...spelled(n, "pin", "pole", "way", "position", "broche"), `${n}p`])) },
    { id: "pitch", under: ["connectors"], values: [["2.0", "2mm pitch"], ["2.54"], ["3.5"], ["3.81"], ["5.0", "5mm pitch"], ["5.08"], ["7.62"]].map(([n, ...more]) => value(n!, [`${n} mm pitch`, `Pas de ${n} mm`, `خطوة ${n} مم`, `间距 ${n} 毫米`], [...spelled(n!, "mm"), ...more])) },
    {
      id: "gender",
      under: ["connectors"],
      values: [value("male", ["Male", "Mâle", "ذكر", "公头"], ["male"]), value("female", ["Female", "Femelle", "أنثى", "母头"], ["female", "femelle"])],
    },
    {
      id: "contact-type",
      under: ["connectors"],
      values: [
        value("crimp", ["Crimp", "À sertir", "كبس", "压接"], ["crimp", "crimping", "compression", "a sertir"], ["crimping tool"]),
        value("screw", ["Screw", "À vis", "برغي", "螺钉连接"], ["screw", "a vis"]),
        value("solder", ["Solder", "À souder", "لحام", "焊接"], ["solder", "soldering", "a souder"], ["solderless"]),
        value("spring", ["Spring or push-in", "À ressort ou push-in", "زنبركي أو بالدفع", "弹簧或直插式"], ["spring", "push in", "lever", "a ressort"]),
      ],
    },
    {
      id: "terminal-shape",
      under: ["connectors/terminals", "connectors/lugs"],
      values: [
        value("ring", ["Ring", "À œillet", "حلقي", "圆形"], ["ring", "oeillet", "ronde"]),
        value("fork", ["Fork", "À fourche", "شوكي", "叉形"], ["fork", "fourche"]),
        value("spade", ["Spade", "Plate", "مجرفة", "插片式"], ["spade", "faston"]),
        value("pin", ["Pin", "À broche", "دبوسي", "针形"], ["pin terminal", "pin type", "pin lug"]),
        value("tubular", ["Tubular", "Tubulaire", "أنبوبي", "管形"], ["tubular", "tube terminal", "tubulaire"]),
        value("bimetal", ["Bimetallic (Cu/Al)", "Bimétallique (Cu/Al)", "ثنائي المعدن (Cu/Al)", "铜铝过渡"], ["bimetal", "bimetallic", "bi metal", "bi metallic", "bimetallique", "cu/al", "cu al", "al/cu", "copper aluminum", "copper aluminium"]),
      ],
    },
    {
      id: "mounting",
      under: ["low-voltage", "medium-voltage", "power-supply", "lighting", "wiring-devices", "switches", "connectors", "accessories/conduit"],
      values: [
        value("din-rail", ["DIN rail mounting", "Montage sur rail DIN", "تركيب على سكة DIN", "导轨安装"], ["din rail", "din mounted", "rail din"]),
        value("panel", ["Panel mounting", "Montage sur panneau", "تركيب على اللوحة", "面板安装"], ["panel mount", "panel mounted", "panel mounting", "montage sur panneau"]),
        value("wall", ["Wall mounting", "Montage mural", "تركيب جداري", "壁挂安装"], ["wall mount", "wall mounted", "wall mounting", "wall", "mural", "murale", "murales"]),
        value("flush", ["Recessed (flush)", "Encastré", "تركيب غائر", "嵌入安装"], ["flush", "recessed", "flush mounted", "encastre", "encastrable"]),
        value("surface", ["Surface mounting", "En saillie", "تركيب سطحي", "明装"], ["surface mount", "surface mounted", "surface mounting", "en saillie"]),
        value("floor", ["Floor-standing", "Au sol", "تركيب أرضي", "落地安装"], ["floor standing", "floor mounted", "free standing"]),
      ],
    },
    { id: "gangs", under: ["wiring-devices"], values: ["1", "2", "3", "4"].map((n) => value(n, [`${n} gang${n === "1" ? "" : "s"}`, `${n} commande${n === "1" ? "" : "s"}`, `عدد المفاتيح: ${n}`, `${n} 开`], spelled(n, "gang"))) },
    { id: "switch-way", under: ["wiring-devices"], values: [value("1", ["1-way", "Simple allumage", "اتجاه واحد", "单控"], ["1 way", "one way", "simple allumage"]), value("2", ["2-way", "Va-et-vient", "اتجاهان", "双控"], ["2 way", "two way", "va et vient"])] },
    { id: "outlets", under: ["wiring-devices/power-strips", "cables/cords"], values: ["2", "3", "4", "5", "6", "8", "10", "12"].map((n) => value(n, [`${n} outlets`, `${n} prises`, `عدد المخارج: ${n}`, `${n} 位插孔`], spelled(n, "outlet", "way", "socket", "prise", "ac outlet"))) },
    {
      id: "plug",
      under: ["wiring-devices", "cables/cords", "power-supply/adapters"],
      values: [
        value("eu", ["EU plug (Schuko, type E/F)", "Prise européenne (type E/F)", "قابس أوروبي (E/F)", "欧标插头（E/F）"], ["eu", "schuko", "european", "vde plug", "french", "europeenne"]),
        value("uk", ["UK plug (BS 1363, type G)", "Prise britannique (type G)", "قابس بريطاني (G)", "英标插头（G）"], ["uk", "british", "bs1363", "bs 1363", "13a", "britannique"]),
        value("us", ["US plug (NEMA, type A/B)", "Prise américaine (type A/B)", "قابس أمريكي (A/B)", "美标插头（A/B）"], ["us", "nema", "american", "5-15p", "americaine"]),
        value("au", ["Australian plug (type I)", "Prise australienne (type I)", "قابس أسترالي (I)", "澳标插头（I）"], ["au", "saa", "australian", "australia"]),
        value("za", ["South African plug (type M/N)", "Prise sud-africaine (type M/N)", "قابس جنوب أفريقي (M/N)", "南非插头（M/N）"], ["south african", "south africa", "sabs"]),
        value("universal", ["Universal", "Universelle", "عالمي", "万能插座"], ["universal", "multi standard", "universelle", "universel"]),
      ],
    },
    { id: "iec-coupler", under: ["cables/cords", "wiring-devices/power-strips"], values: coded(["# connector (IEC 60320)", "Connecteur # (IEC 60320)", "موصل # (IEC 60320)", "# 接口（IEC 60320）"], "C5", "C7", "C13", "C14", "C15", "C19", "C20") },
    {
      id: "wiring-feature",
      under: ["wiring-devices"],
      values: [
        value("usb", ["With USB", "Avec USB", "مع USB", "带 USB"], ["usb", "type c"]),
        value("smart", ["Smart (Wi-Fi, app)", "Connecté (Wi-Fi, appli)", "ذكي (واي فاي، تطبيق)", "智能（Wi-Fi、APP）"], ["smart", "wifi", "wi-fi", "tuya", "zigbee", "connecte", "connectee"]),
        value("touch", ["Touch", "Tactile", "لمس", "触摸"], ["touch", "tactile"]),
        value("dimmer", ["Dimmer", "Variateur", "مخفت إضاءة", "调光"], ["dimmer", "dimming", "variateur"]),
        value("gfci", ["Ground-fault protection (GFCI)", "Protection différentielle (GFCI)", "حماية من التسرب الأرضي (GFCI)", "接地故障保护（GFCI）"], ["gfci", "ground fault"]),
        value("surge", ["Surge protection", "Protection contre les surtensions", "حماية من زيادة الجهد", "防浪涌"], ["surge", "parasurtenseur"]),
      ],
    },
    { id: "color", under: ["cables", "accessories", "connectors", "wiring-devices", "switches"], values: colors("black", "white", "red", "blue", "yellow", "green", "yellow-green", "orange", "grey", "brown", "transparent") },
    { id: "length", under: ["cables", "accessories/tapes", "lighting/strips"], values: figures(["# m long", "Longueur # m", "طول # م", "长 # 米"], ["m", "meter", "metre", "mtr"], "0.5", "1", "1.5", "1.8", "2", "3", "5", "10", "15", "20", "25", "30", "50", "90", "100", "180", "200", "305", "500", "1000") },
    {
      id: "feature",
      values: [
        ...features("waterproof", "uv-resistant", "oil-resistant", "heat-resistant", "corrosion-resistant", "explosion-proof", "heavy-duty", "self-adhesive", "eco-friendly", "custom"),
        value("reusable", ["Reusable", "Réutilisable", "قابل لإعادة الاستخدام", "可重复使用"], ["reusable", "releasable", "reutilisable"]),
        value("anti-rodent", ["Rodent & termite proof", "Anti-rongeurs et termites", "مقاوم للقوارض والنمل الأبيض", "防鼠防白蚁"], ["anti rodent", "rodent proof", "rodent resistant", "anti termite", "termite proof", "anti rongeur"]),
      ],
    },
    {
      id: "use",
      values: [
        value("outdoors", ["For outdoors", "Pour l’extérieur", "للاستخدام الخارجي", "户外用"], ["outdoor", "outdoors", "exterieur"]),
        value("indoors", ["For indoors", "Pour l’intérieur", "للاستخدام الداخلي", "室内用"], ["indoor", "indoors", "interieur"]),
        value("underground", ["Underground (direct burial)", "Souterrain (enterré)", "تحت الأرض (دفن مباشر)", "直埋地下"], ["underground", "direct burial", "buried", "enterre", "souterrain"]),
        value("home", ["Home & residential", "Résidentiel", "المنازل", "家用住宅"], ["home", "household", "residential", "domestic", "residentiel", "domestique"]),
        value("substations", ["Substations & grids", "Postes et réseaux électriques", "محطات وشبكات الكهرباء", "变电站与电网"], ["substation", "switchyard", "power grid", "utility", "poste electrique", "postes electriques"]),
        value("wind", ["Wind power", "Éolien", "طاقة الرياح", "风电"], ["wind power", "wind turbine", "wind energy", "eolien", "eolienne"]),
        ...uses("industrial", "oil-gas", "nuclear", "mining", "shipbuilding", "automotive"),
      ],
    },
    {
      id: "certification",
      values: [
        value("ce", "CE", certified("ce", "ce rohs", "ce/rohs", "ce, rohs", "ce & rohs", "ce tuv", "ce iso", "marquage ce", "certifie ce")),
        value("ul", "UL", ["ul", "cul", "culus"]),
        value("csa", "CSA", ["csa"]), value("vde", "VDE", ["vde"]), value("tuv", "TÜV", ["tuv"]), value("cb", "CB", certified("cb")), value("ccc", "CCC", ["ccc"]),
        value("rohs", "RoHS", ["rohs"]), value("kema", "KEMA", ["kema"]), value("etl", "ETL", ["etl"]), value("cqc", "CQC", ["cqc"]), value("saa", "SAA", ["saa"]), value("ukca", "UKCA", ["ukca"]),
        value("nf", "NF", certified("nf", "norme nf", "marque nf")), value("cpr", "CPR", ["cpr", "cca s1", "dca s2"]), value("bis", "BIS (ISI)", certified("bis", "isi mark", "isi marked")),
      ],
    },
    {
      id: "cable-standard",
      under: ["cables", "accessories", "connectors/solar"],
      values: [
        ...["60227", "60245", "60331", "60332", "60502", "60840", "62067", "61089", "62930"].map((n) => standard("IEC", n)),
        ...["50525", "50618", "50182"].map((n) => standard("EN", n)),
        ...norms("BS", "215", "5467", "6004", "6622", "6724", "7870"), ...norms("IS", "694", "1554", "7098", "398"), ...norms("ASTM", "B8", "B231", "B232", "B399"), ...norms("UL", "44", "83"),
        value("nf-c-33-209", "NF C 33-209", ["nf c 33-209", "nfc 33-209", "nfc33-209", "nf c33-209"]),
        standard("DIN", "48201"), standard("GB/T", "12706"),
      ],
    },
  ],
};
